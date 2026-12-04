import { Request, Response } from 'express';
import { CompanyPayment, PaymentAllocation, BillingPeriod } from '../models';
import { BILLING_STATUSES } from '../constants';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AuditService } from '../services/auditService';
import { FinancialEngine } from '../services/financialEngine';

export class CompanyPaymentController {
  static async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const {
        amountPaise: rawAmountPaise,
        grossAmountPaise: rawGrossAmountPaise,
        commissionPercent = 0,
        paymentDate,
        paymentMethod,
        transactionReference,
        notes,
        allocations = [],
      } = req.body as {
        amountPaise?: number;
        grossAmountPaise?: number;
        commissionPercent?: number;
        paymentDate?: string;
        paymentMethod: any;
        transactionReference?: string;
        notes?: string;
        allocations?: Array<{ billingPeriodId: string; amountPaise: number }>;
      };
      const adminId = req.admin?.id || 'admin';

      const grossAmountPaise = rawGrossAmountPaise ?? rawAmountPaise ?? 0;
      const pct = Math.max(0, Math.min(100, Number(commissionPercent) || 0));
      const commissionAmountPaise = Math.round((grossAmountPaise * pct) / 100);
      const netAmountPaise = grossAmountPaise - commissionAmountPaise;

      if (netAmountPaise <= 0) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_NET_AMOUNT',
            message: 'Net amount after company commission must be greater than zero',
          },
        });
        return;
      }

      // Validate allocations total does not exceed net payment amount
      const allocatedTotal = allocations.reduce((sum, a) => sum + a.amountPaise, 0);
      if (allocatedTotal > netAmountPaise) {
        res.status(400).json({
          success: false,
          error: {
            code: 'ALLOCATION_EXCEEDS_PAYMENT',
            message: `Allocated amount (₹${allocatedTotal / 100}) cannot exceed net received amount (₹${netAmountPaise / 100})`,
          },
        });
        return;
      }

      // Create company payment
      const payment = await CompanyPayment.create({
        amountPaise: netAmountPaise,
        grossAmountPaise,
        commissionPercent: pct,
        commissionAmountPaise,
        paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
        paymentMethod,
        transactionReference,
        notes,
        createdBy: adminId,
      });

      // Process allocations
      const createdAllocations = [];
      for (const alloc of allocations) {
        const billing = await BillingPeriod.findById(alloc.billingPeriodId);
        if (!billing) continue;

        const pa = await PaymentAllocation.create({
          companyPaymentId: payment._id,
          billingPeriodId: billing._id,
          allocatedAmountPaise: alloc.amountPaise,
        });

        // Update billing period received & outstanding
        billing.totalReceivedPaise += alloc.amountPaise;
        billing.outstandingPaise = Math.max(0, billing.totalAmountPaise - billing.totalReceivedPaise);

        if (billing.outstandingPaise === 0) {
          billing.status = BILLING_STATUSES.PAID;
        } else if (billing.totalReceivedPaise > 0) {
          billing.status = BILLING_STATUSES.PARTIALLY_PAID;
        }

        await billing.save();
        createdAllocations.push(pa);
      }

      await AuditService.log({
        adminId,
        action: 'COMPANY_PAYMENT_RECORDED',
        entity: 'CompanyPayment',
        entityId: payment._id.toString(),
        details: { amountPaise: netAmountPaise, grossAmountPaise, commissionPercent: pct, commissionAmountPaise, paymentMethod, transactionReference, allocatedTotal },
      });

      res.status(201).json({
        success: true,
        data: {
          payment,
          allocations: createdAllocations,
        },
      });
    } catch (err) {
      console.error('[Company Payment Create Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'PAYMENT_CREATE_ERROR', message: 'Failed to record company payment' },
      });
    }
  }

  static async list(req: Request, res: Response): Promise<void> {
    try {
      const payments = await CompanyPayment.find().sort({ paymentDate: -1 });
      const allocations = await PaymentAllocation.find().populate('billingPeriodId', 'billingNumber periodStart periodEnd');

      const allocMap = new Map<string, any[]>();
      for (const a of allocations) {
        const pId = a.companyPaymentId.toString();
        if (!allocMap.has(pId)) allocMap.set(pId, []);
        allocMap.get(pId)!.push(a);
      }

      const result = payments.map((p) => ({
        ...p.toObject(),
        allocations: allocMap.get(p._id.toString()) || [],
      }));

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'PAYMENTS_FETCH_ERROR', message: 'Failed to fetch company payments' },
      });
    }
  }

  static async getOutstanding(req: Request, res: Response): Promise<void> {
    try {
      const summary = await FinancialEngine.getCompanyFinancialSummary();
      const unpaidBillings = await BillingPeriod.find({
        status: { $in: [BILLING_STATUSES.FINALIZED, BILLING_STATUSES.PARTIALLY_PAID] },
      }).sort({ periodStart: 1 });

      res.status(200).json({
        success: true,
        data: {
          ...summary,
          unpaidBillings,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'OUTSTANDING_FETCH_ERROR', message: 'Failed to fetch outstanding receivables' },
      });
    }
  }
}
