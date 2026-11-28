import { Request, Response } from 'express';
import { Attendance, Worker } from '../models';
import { ATTENDANCE_FRACTIONS } from '../constants';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AuditService } from '../services/auditService';

export class AttendanceController {
  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { date, workerId, month } = req.query as {
        date?: string;
        workerId?: string;
        month?: string; // YYYY-MM
      };

      const filter: Record<string, unknown> = {};
      if (date) filter.date = date;
      if (workerId) filter.workerId = workerId;
      if (month) filter.date = { $regex: `^${month}` };

      const records = await Attendance.find(filter)
        .populate('workerId', 'name workerCode phone')
        .sort({ date: -1 });

      res.status(200).json({
        success: true,
        data: records,
      });
    } catch (err) {
      console.error('[Attendance List Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'ATTENDANCE_FETCH_ERROR', message: 'Failed to fetch attendance records' },
      });
    }
  }

  static async mark(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { workerId, date, status, notes } = req.body;
      const adminId = req.admin?.id || 'admin';

      // Check worker
      const worker = await Worker.findById(workerId);
      if (!worker) {
        res.status(404).json({
          success: false,
          error: { code: 'WORKER_NOT_FOUND', message: 'Worker not found' },
        });
        return;
      }

      // Check for existing attendance on this date
      const existing = await Attendance.findOne({ workerId, date });
      if (existing) {
        res.status(409).json({
          success: false,
          error: {
            code: 'DUPLICATE_ATTENDANCE',
            message: `Attendance already marked for worker ${worker.workerCode} on ${date}. Use correction endpoint to modify.`,
          },
        });
        return;
      }

      const fraction = ATTENDANCE_FRACTIONS[status as keyof typeof ATTENDANCE_FRACTIONS];
      const companyAmountPaise = Math.round(worker.companyDailyRatePaise * fraction);
      const workerWagePaise = Math.round(worker.workerDailyWagePaise * fraction);

      const record = await Attendance.create({
        workerId,
        date,
        status,
        attendanceFraction: fraction,
        companyRateSnapshotPaise: worker.companyDailyRatePaise,
        workerWageSnapshotPaise: worker.workerDailyWagePaise,
        companyAmountPaise,
        workerWagePaise,
        notes,
        createdBy: adminId,
      });

      await AuditService.log({
        adminId,
        action: 'ATTENDANCE_MARKED',
        entity: 'Attendance',
        entityId: record._id.toString(),
        details: { workerId, date, status, companyAmountPaise, workerWagePaise },
      });

      res.status(201).json({
        success: true,
        data: record,
      });
    } catch (err) {
      console.error('[Attendance Mark Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'ATTENDANCE_MARK_ERROR', message: 'Failed to mark attendance' },
      });
    }
  }

  static async markBulk(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { date, records } = req.body as {
        date: string;
        records: Array<{ workerId: string; status: 'present' | 'half_day' | 'absent'; notes?: string }>;
      };
      const adminId = req.admin?.id || 'admin';

      const workerIds = records.map((r) => r.workerId);
      const workers = await Worker.find({ _id: { $in: workerIds } });
      const workerMap = new Map(workers.map((w) => [w._id.toString(), w]));

      // Check existing attendance on this date
      const existingRecords = await Attendance.find({ date, workerId: { $in: workerIds } });
      const existingWorkerIds = new Set(existingRecords.map((r) => r.workerId.toString()));

      const created = [];
      const skipped = [];

      for (const item of records) {
        if (existingWorkerIds.has(item.workerId)) {
          skipped.push({ workerId: item.workerId, reason: 'Already marked on this date' });
          continue;
        }

        const worker = workerMap.get(item.workerId);
        if (!worker) {
          skipped.push({ workerId: item.workerId, reason: 'Worker not found' });
          continue;
        }

        const fraction = ATTENDANCE_FRACTIONS[item.status];
        const companyAmountPaise = Math.round(worker.companyDailyRatePaise * fraction);
        const workerWagePaise = Math.round(worker.workerDailyWagePaise * fraction);

        const record = await Attendance.create({
          workerId: item.workerId,
          date,
          status: item.status,
          attendanceFraction: fraction,
          companyRateSnapshotPaise: worker.companyDailyRatePaise,
          workerWageSnapshotPaise: worker.workerDailyWagePaise,
          companyAmountPaise,
          workerWagePaise,
          notes: item.notes,
          createdBy: adminId,
        });

        created.push(record);
      }

      await AuditService.log({
        adminId,
        action: 'ATTENDANCE_BULK_MARKED',
        entity: 'Attendance',
        details: { date, countCreated: created.length, countSkipped: skipped.length },
      });

      res.status(200).json({
        success: true,
        data: {
          date,
          createdCount: created.length,
          skippedCount: skipped.length,
          created,
          skipped,
        },
      });
    } catch (err) {
      console.error('[Bulk Attendance Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'BULK_ATTENDANCE_ERROR', message: 'Failed to process bulk attendance' },
      });
    }
  }

  static async correct(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const attendanceId = req.params.id;
      const { status, correctionReason, notes } = req.body;
      const adminId = req.admin?.id || 'admin';

      const attendance = await Attendance.findById(attendanceId);
      if (!attendance) {
        res.status(404).json({
          success: false,
          error: { code: 'ATTENDANCE_NOT_FOUND', message: 'Attendance record not found' },
        });
        return;
      }

      const oldStatus = attendance.status;
      const fraction = ATTENDANCE_FRACTIONS[status as keyof typeof ATTENDANCE_FRACTIONS];

      // Maintain immutable rates from snapshot:
      const companyAmountPaise = Math.round(attendance.companyRateSnapshotPaise * fraction);
      const workerWagePaise = Math.round(attendance.workerWageSnapshotPaise * fraction);

      attendance.status = status;
      attendance.attendanceFraction = fraction;
      attendance.companyAmountPaise = companyAmountPaise;
      attendance.workerWagePaise = workerWagePaise;
      attendance.updatedBy = adminId as any;
      attendance.correctionReason = correctionReason;
      if (notes !== undefined) attendance.notes = notes;

      await attendance.save();

      await AuditService.log({
        adminId,
        action: 'ATTENDANCE_CORRECTED',
        entity: 'Attendance',
        entityId: attendance._id.toString(),
        details: {
          oldStatus,
          newStatus: status,
          correctionReason,
          companyAmountPaise,
          workerWagePaise,
        },
      });

      res.status(200).json({
        success: true,
        data: attendance,
      });
    } catch (err) {
      console.error('[Attendance Correction Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'ATTENDANCE_CORRECTION_ERROR', message: 'Failed to correct attendance' },
      });
    }
  }

  static async getCalendar(req: Request, res: Response): Promise<void> {
    try {
      const { month } = req.query as { month: string }; // YYYY-MM
      if (!month || !/^\d{4}-\d{2}$/.test(month)) {
        res.status(400).json({
          success: false,
          error: { code: 'INVALID_MONTH', message: 'Valid month (YYYY-MM) is required' },
        });
        return;
      }

      const workers = await Worker.find({ isActive: true }).select('name workerCode phone designationId');
      const attendance = await Attendance.find({ date: { $regex: `^${month}` } }).lean();

      // Map by workerId -> date -> attendance
      const calendarMap: Record<string, Record<string, unknown>> = {};

      for (const att of attendance) {
        const wId = att.workerId.toString();
        if (!calendarMap[wId]) calendarMap[wId] = {};
        calendarMap[wId][att.date] = {
          id: att._id,
          status: att.status,
          companyAmountPaise: att.companyAmountPaise,
          workerWagePaise: att.workerWagePaise,
          notes: att.notes,
        };
      }

      res.status(200).json({
        success: true,
        data: {
          month,
          workers,
          calendar: calendarMap,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'ATTENDANCE_CALENDAR_ERROR', message: 'Failed to load calendar' },
      });
    }
  }
}
