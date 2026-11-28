import { Request, Response } from 'express';
import { WorkerTransaction, Worker } from '../models';
import { FinancialEngine } from '../services/financialEngine';
import { WORKER_TRANSACTION_TYPES } from '../constants';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AuditService } from '../services/auditService';

export class WorkerTransactionController {
  static async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const {
        workerId,
        type,
        amountPaise,
        paymentDate,
        paymentMethod,
        transactionReference,
        notes,
      } = req.body;
      const adminId = req.admin?.id || 'admin';

      const worker = await Worker.findById(workerId);
      if (!worker) {
        res.status(404).json({
          success: false,
          error: { code: 'WORKER_NOT_FOUND', message: 'Worker not found' },
        });
        return;
      }

      // Snapshot balance before transaction
      const balanceBefore = await FinancialEngine.getWorkerFinancialSummary(workerId);

      const tx = await WorkerTransaction.create({
        workerId,
        type,
        amountPaise,
        paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
        paymentMethod,
        transactionReference,
        notes,
        createdBy: adminId,
      });

      // Snapshot balance after transaction
      const balanceAfter = await FinancialEngine.getWorkerFinancialSummary(workerId);

      await AuditService.log({
        adminId,
        action: 'WORKER_TRANSACTION_CREATED',
        entity: 'WorkerTransaction',
        entityId: tx._id.toString(),
        details: {
          workerId,
          type,
          amountPaise,
          paymentMethod,
          transactionReference,
        },
      });

      res.status(201).json({
        success: true,
        data: {
          transaction: tx,
          balanceBefore,
          balanceAfter,
        },
      });
    } catch (err) {
      console.error('[Worker Transaction Create Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'TRANSACTION_CREATE_ERROR', message: 'Failed to record transaction' },
      });
    }
  }

  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { workerId, type, startDate, endDate } = req.query as {
        workerId?: string;
        type?: string;
        startDate?: string;
        endDate?: string;
      };

      const filter: Record<string, unknown> = {};
      if (workerId) filter.workerId = workerId;
      if (type) filter.type = type;
      if (startDate && endDate) {
        filter.paymentDate = {
          $gte: new Date(startDate),
          $lte: new Date(`${endDate}T23:59:59.999Z`),
        };
      }

      const transactions = await WorkerTransaction.find(filter)
        .populate('workerId', 'name workerCode phone')
        .sort({ paymentDate: -1 });

      res.status(200).json({
        success: true,
        data: transactions,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'TRANSACTION_FETCH_ERROR', message: 'Failed to fetch transactions' },
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const tx = await WorkerTransaction.findById(req.params.id)
        .populate('workerId')
        .populate('relatedTransactionId');

      if (!tx) {
        res.status(404).json({
          success: false,
          error: { code: 'TRANSACTION_NOT_FOUND', message: 'Transaction not found' },
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: tx,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'TRANSACTION_FETCH_ERROR', message: 'Failed to fetch transaction' },
      });
    }
  }

  static async reverse(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const txId = req.params.id;
      const { reversalReason } = req.body;
      const adminId = req.admin?.id || 'admin';

      const originalTx = await WorkerTransaction.findById(txId);
      if (!originalTx) {
        res.status(404).json({
          success: false,
          error: { code: 'TRANSACTION_NOT_FOUND', message: 'Original transaction not found' },
        });
        return;
      }

      if (originalTx.type === WORKER_TRANSACTION_TYPES.REVERSAL) {
        res.status(400).json({
          success: false,
          error: { code: 'CANNOT_REVERSE_REVERSAL', message: 'Cannot reverse an existing reversal transaction' },
        });
        return;
      }

      // Check if already reversed
      const existingReversal = await WorkerTransaction.findOne({
        relatedTransactionId: originalTx._id,
        type: WORKER_TRANSACTION_TYPES.REVERSAL,
      });

      if (existingReversal) {
        res.status(400).json({
          success: false,
          error: { code: 'ALREADY_REVERSED', message: 'This transaction has already been reversed' },
        });
        return;
      }

      // Create Reversal transaction
      const reversalTx = await WorkerTransaction.create({
        workerId: originalTx.workerId,
        type: WORKER_TRANSACTION_TYPES.REVERSAL,
        amountPaise: originalTx.amountPaise,
        paymentDate: new Date(),
        paymentMethod: originalTx.paymentMethod,
        transactionReference: `REV-${originalTx._id}`,
        relatedTransactionId: originalTx._id,
        reversalReason,
        notes: `Reversal of transaction ${originalTx._id}: ${reversalReason}`,
        createdBy: adminId,
      });

      const updatedBalance = await FinancialEngine.getWorkerFinancialSummary(originalTx.workerId.toString());

      await AuditService.log({
        adminId,
        action: 'WORKER_TRANSACTION_REVERSED',
        entity: 'WorkerTransaction',
        entityId: reversalTx._id.toString(),
        details: {
          originalTransactionId: originalTx._id.toString(),
          reversalReason,
          amountPaise: originalTx.amountPaise,
        },
      });

      res.status(200).json({
        success: true,
        data: {
          reversalTransaction: reversalTx,
          updatedBalance,
        },
      });
    } catch (err) {
      console.error('[Worker Transaction Reversal Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'REVERSAL_ERROR', message: 'Failed to reverse transaction' },
      });
    }
  }
}
