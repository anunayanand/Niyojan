import { Request, Response } from 'express';
import { DateTime } from 'luxon';
import { BillingPeriod, Attendance, Worker, PaymentAllocation, CompanyPayment } from '../models';
import { BILLING_STATUSES, TIMEZONE } from '../constants';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AuditService } from '../services/auditService';

export class BillingController {
  static async generate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { periodStart, periodEnd, notes } = req.body;
      const adminId = req.admin?.id || 'admin';

      if (periodStart > periodEnd) {
        res.status(400).json({
          success: false,
          error: { code: 'INVALID_PERIOD', message: 'Start date cannot be after end date' },
        });
        return;
      }

      // Check attendance records within this period
      const attendance = await Attendance.find({
        date: { $gte: periodStart, $lte: periodEnd },
      }).populate('workerId');

      if (attendance.length === 0) {
        res.status(400).json({
          success: false,
          error: {
            code: 'NO_ATTENDANCE_FOUND',
            message: `No attendance records found between ${periodStart} and ${periodEnd}`,
          },
        });
        return;
      }

      // Aggregate worker wise items
      const workerItemMap = new Map<string, {
        workerId: any;
        workerName: string;
        workerCode: string;
        designationName: string;
        presentDays: number;
        halfDays: number;
        absentDays: number;
        effectiveDays: number;
        companyDailyRatePaise: number;
        totalAmountPaise: number;
      }>();

      for (const att of attendance) {
        const worker = att.workerId as any;
        if (!worker) continue;

        const wId = worker._id.toString();
        if (!workerItemMap.has(wId)) {
          workerItemMap.set(wId, {
            workerId: worker._id,
            workerName: worker.name,
            workerCode: worker.workerCode,
            designationName: 'Worker',
            presentDays: 0,
            halfDays: 0,
            absentDays: 0,
            effectiveDays: 0,
            companyDailyRatePaise: att.companyRateSnapshotPaise || worker.companyDailyRatePaise,
            totalAmountPaise: 0,
          });
        }

        const item = workerItemMap.get(wId)!;
        if (att.status === 'present') item.presentDays += 1;
        else if (att.status === 'half_day') item.halfDays += 1;
        else if (att.status === 'absent') item.absentDays += 1;

        item.effectiveDays += att.attendanceFraction;
        item.totalAmountPaise += att.companyAmountPaise;
      }

      const items = Array.from(workerItemMap.values());
      const totalAmountPaise = items.reduce((sum, i) => sum + i.totalAmountPaise, 0);

      // Unique billing number: BILL-YYYYMMDD-XXXX
      const datePrefix = DateTime.now().setZone(TIMEZONE).toFormat('yyyyMMdd');
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const billingNumber = `BILL-${datePrefix}-${randomSuffix}`;

      const billing = await BillingPeriod.create({
        periodStart,
        periodEnd,
        billingNumber,
        status: BILLING_STATUSES.DRAFT,
        totalAmountPaise,
        totalReceivedPaise: 0,
        outstandingPaise: totalAmountPaise,
        items,
        notes,
      });

      await AuditService.log({
        adminId,
        action: 'BILLING_GENERATED',
        entity: 'BillingPeriod',
        entityId: billing._id.toString(),
        details: { billingNumber, periodStart, periodEnd, totalAmountPaise },
      });

      res.status(201).json({
        success: true,
        data: billing,
      });
    } catch (err) {
      console.error('[Billing Generate Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'BILLING_GENERATE_ERROR', message: 'Failed to generate billing' },
      });
    }
  }

  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { status } = req.query as { status?: string };
      const filter: Record<string, unknown> = {};
      if (status) filter.status = status;

      const billings = await BillingPeriod.find(filter).sort({ periodStart: -1 });

      res.status(200).json({
        success: true,
        data: billings,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'BILLING_FETCH_ERROR', message: 'Failed to fetch billing periods' },
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const billing = await BillingPeriod.findById(req.params.id);
      if (!billing) {
        res.status(404).json({
          success: false,
          error: { code: 'BILLING_NOT_FOUND', message: 'Billing period not found' },
        });
        return;
      }

      // Get payments allocated to this billing period
      const allocations = await PaymentAllocation.find({ billingPeriodId: billing._id })
        .populate('companyPaymentId');

      res.status(200).json({
        success: true,
        data: {
          billing,
          allocations,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'BILLING_FETCH_ERROR', message: 'Failed to fetch billing details' },
      });
    }
  }

  static async finalize(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const billingId = req.params.id;
      const adminId = req.admin?.id || 'admin';

      const billing = await BillingPeriod.findById(billingId);
      if (!billing) {
        res.status(404).json({
          success: false,
          error: { code: 'BILLING_NOT_FOUND', message: 'Billing period not found' },
        });
        return;
      }

      if (billing.status !== BILLING_STATUSES.DRAFT) {
        res.status(400).json({
          success: false,
          error: { code: 'ALREADY_FINALIZED', message: `Billing is already ${billing.status}` },
        });
        return;
      }

      billing.status = BILLING_STATUSES.FINALIZED;
      billing.finalizedAt = new Date();
      await billing.save();

      await AuditService.log({
        adminId,
        action: 'BILLING_FINALIZED',
        entity: 'BillingPeriod',
        entityId: billing._id.toString(),
        details: { billingNumber: billing.billingNumber, totalAmountPaise: billing.totalAmountPaise },
      });

      res.status(200).json({
        success: true,
        data: billing,
      });
    } catch (err) {
      console.error('[Billing Finalize Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'BILLING_FINALIZE_ERROR', message: 'Failed to finalize billing' },
      });
    }
  }

  static async getStatement(req: Request, res: Response): Promise<void> {
    try {
      const billing = await BillingPeriod.findById(req.params.id);
      if (!billing) {
        res.status(404).json({
          success: false,
          error: { code: 'BILLING_NOT_FOUND', message: 'Billing period not found' },
        });
        return;
      }

      const allocations = await PaymentAllocation.find({ billingPeriodId: billing._id })
        .populate('companyPaymentId');

      res.status(200).json({
        success: true,
        data: {
          billing,
          allocations,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'BILLING_STATEMENT_ERROR', message: 'Failed to generate statement' },
      });
    }
  }
}
