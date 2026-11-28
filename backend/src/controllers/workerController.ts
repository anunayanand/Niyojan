import { Request, Response } from 'express';
import { Worker, Designation, Attendance, WorkerTransaction } from '../models';
import { FinancialEngine } from '../services/financialEngine';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AuditService } from '../services/auditService';

export class WorkerController {
  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { search, designationId, isActive, sortBy = 'name', sortOrder = 'asc' } = req.query as {
        search?: string;
        designationId?: string;
        isActive?: string;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
      };

      const filter: Record<string, unknown> = {};

      if (isActive !== undefined && isActive !== '') {
        filter.isActive = isActive === 'true';
      }

      if (designationId) {
        filter.designationId = designationId;
      }

      if (search && search.trim()) {
        const term = search.trim();
        filter.$or = [
          { name: { $regex: term, $options: 'i' } },
          { phone: { $regex: term, $options: 'i' } },
          { workerCode: { $regex: term, $options: 'i' } },
        ];
      }

      const sortDir = sortOrder === 'desc' ? -1 : 1;
      const sortOptions: Record<string, 1 | -1> = { [sortBy]: sortDir };

      const workers = await Worker.find(filter)
        .populate('designationId', 'name')
        .sort(sortOptions)
        .lean();

      res.status(200).json({
        success: true,
        data: workers,
      });
    } catch (err) {
      console.error('[Worker List Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_FETCH_ERROR', message: 'Failed to fetch workers' },
      });
    }
  }

  static async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const {
        workerCode,
        name,
        phone,
        designationId,
        joiningDate,
        companyDailyRatePaise,
        workerDailyWagePaise,
        notes,
      } = req.body;

      const codeNormalized = workerCode.trim().toUpperCase();
      const existing = await Worker.findOne({ workerCode: codeNormalized });
      if (existing) {
        res.status(409).json({
          success: false,
          error: { code: 'DUPLICATE_WORKER_CODE', message: `Worker code "${codeNormalized}" already exists` },
        });
        return;
      }

      const designation = await Designation.findById(designationId);
      if (!designation) {
        res.status(404).json({
          success: false,
          error: { code: 'DESIGNATION_NOT_FOUND', message: 'Selected designation not found' },
        });
        return;
      }

      const worker = await Worker.create({
        workerCode: codeNormalized,
        name: name.trim(),
        phone: phone.trim(),
        designationId,
        joiningDate: joiningDate ? new Date(joiningDate) : new Date(),
        companyDailyRatePaise,
        workerDailyWagePaise,
        notes,
        isActive: true,
      });

      await AuditService.log({
        adminId: req.admin?.id || 'admin',
        action: 'WORKER_CREATED',
        entity: 'Worker',
        entityId: worker._id.toString(),
        details: { name: worker.name, workerCode: worker.workerCode },
      });

      res.status(201).json({
        success: true,
        data: worker,
      });
    } catch (err) {
      console.error('[Worker Create Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_CREATE_ERROR', message: 'Failed to create worker' },
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const worker = await Worker.findById(req.params.id).populate('designationId');
      if (!worker) {
        res.status(404).json({
          success: false,
          error: { code: 'WORKER_NOT_FOUND', message: 'Worker not found' },
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: worker,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_FETCH_ERROR', message: 'Failed to fetch worker' },
      });
    }
  }

  static async update(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const worker = await Worker.findById(req.params.id);
      if (!worker) {
        res.status(404).json({
          success: false,
          error: { code: 'WORKER_NOT_FOUND', message: 'Worker not found' },
        });
        return;
      }

      const updates = req.body;
      if (updates.name) worker.name = updates.name.trim();
      if (updates.phone) worker.phone = updates.phone.trim();
      if (updates.designationId) worker.designationId = updates.designationId;
      if (updates.companyDailyRatePaise !== undefined) {
        worker.companyDailyRatePaise = updates.companyDailyRatePaise;
      }
      if (updates.workerDailyWagePaise !== undefined) {
        worker.workerDailyWagePaise = updates.workerDailyWagePaise;
      }
      if (updates.notes !== undefined) worker.notes = updates.notes;
      if (updates.isActive !== undefined) worker.isActive = updates.isActive;

      await worker.save();

      await AuditService.log({
        adminId: req.admin?.id || 'admin',
        action: 'WORKER_UPDATED',
        entity: 'Worker',
        entityId: worker._id.toString(),
        details: updates,
      });

      res.status(200).json({
        success: true,
        data: worker,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_UPDATE_ERROR', message: 'Failed to update worker' },
      });
    }
  }

  static async updateStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { isActive } = req.body;
      const worker = await Worker.findByIdAndUpdate(
        req.params.id,
        { isActive: Boolean(isActive) },
        { new: true }
      );

      if (!worker) {
        res.status(404).json({
          success: false,
          error: { code: 'WORKER_NOT_FOUND', message: 'Worker not found' },
        });
        return;
      }

      await AuditService.log({
        adminId: req.admin?.id || 'admin',
        action: 'WORKER_STATUS_CHANGED',
        entity: 'Worker',
        entityId: worker._id.toString(),
        details: { isActive },
      });

      res.status(200).json({
        success: true,
        data: worker,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_STATUS_ERROR', message: 'Failed to update worker status' },
      });
    }
  }

  static async getSummary(req: Request, res: Response): Promise<void> {
    try {
      const workerId = String(req.params.id);
      const worker = await Worker.findById(workerId).populate('designationId');
      if (!worker) {
        res.status(404).json({
          success: false,
          error: { code: 'WORKER_NOT_FOUND', message: 'Worker not found' },
        });
        return;
      }

      // Attendance statistics
      const attendance = await Attendance.find({ workerId });
      let presentCount = 0;
      let halfDayCount = 0;
      let absentCount = 0;

      for (const a of attendance) {
        if (a.status === 'present') presentCount += 1;
        else if (a.status === 'half_day') halfDayCount += 1;
        else if (a.status === 'absent') absentCount += 1;
      }

      const totalEffectiveDays = presentCount + halfDayCount * 0.5;

      // Financial Engine calculation
      const financials = await FinancialEngine.getWorkerFinancialSummary(workerId);

      res.status(200).json({
        success: true,
        data: {
          worker,
          attendance: {
            totalRecords: attendance.length,
            presentDays: presentCount,
            halfDays: halfDayCount,
            absentDays: absentCount,
            effectiveDays: totalEffectiveDays,
          },
          financials,
        },
      });
    } catch (err) {
      console.error('[Worker Summary Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_SUMMARY_ERROR', message: 'Failed to get worker summary' },
      });
    }
  }

  static async getAttendance(req: Request, res: Response): Promise<void> {
    try {
      const { month } = req.query as { month?: string }; // YYYY-MM
      const workerId = req.params.id;

      const filter: Record<string, unknown> = { workerId };
      if (month) {
        filter.date = { $regex: `^${month}` };
      }

      const records = await Attendance.find(filter).sort({ date: -1 });

      res.status(200).json({
        success: true,
        data: records,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_ATTENDANCE_ERROR', message: 'Failed to fetch attendance' },
      });
    }
  }

  static async getTransactions(req: Request, res: Response): Promise<void> {
    try {
      const workerId = req.params.id;
      const transactions = await WorkerTransaction.find({ workerId }).sort({ paymentDate: -1 });

      res.status(200).json({
        success: true,
        data: transactions,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_TRANSACTIONS_ERROR', message: 'Failed to fetch transactions' },
      });
    }
  }

  static async getStatement(req: Request, res: Response): Promise<void> {
    try {
      const workerId = String(req.params.id);
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };

      const worker = await Worker.findById(workerId).populate('designationId');
      if (!worker) {
        res.status(404).json({
          success: false,
          error: { code: 'WORKER_NOT_FOUND', message: 'Worker not found' },
        });
        return;
      }

      const attFilter: Record<string, unknown> = { workerId };
      const txFilter: Record<string, unknown> = { workerId };

      if (startDate && endDate) {
        attFilter.date = { $gte: startDate, $lte: endDate };
        txFilter.paymentDate = {
          $gte: new Date(startDate),
          $lte: new Date(`${endDate}T23:59:59.999Z`),
        };
      }

      const attendance = await Attendance.find(attFilter).sort({ date: 1 });
      const transactions = await WorkerTransaction.find(txFilter).sort({ paymentDate: 1 });
      const financials = await FinancialEngine.getWorkerFinancialSummary(workerId, startDate, endDate);

      res.status(200).json({
        success: true,
        data: {
          worker,
          period: { startDate, endDate },
          financials,
          attendance,
          transactions,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'WORKER_STATEMENT_ERROR', message: 'Failed to generate statement' },
      });
    }
  }
}
