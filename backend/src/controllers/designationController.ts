import { Request, Response } from 'express';
import { Designation, Worker } from '../models';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AuditService } from '../services/auditService';

const DEFAULT_DESIGNATIONS = [
  {
    name: 'Helper',
    defaultCompanyDailyRatePaise: 70000,
    defaultWorkerDailyWagePaise: 55000,
    description: 'General site helper',
    isActive: true,
  },
  {
    name: 'Mason',
    defaultCompanyDailyRatePaise: 110000,
    defaultWorkerDailyWagePaise: 85000,
    description: 'Masonry and brickwork specialist',
    isActive: true,
  },
  {
    name: 'Electrician',
    defaultCompanyDailyRatePaise: 120000,
    defaultWorkerDailyWagePaise: 95000,
    description: 'Electrical wiring and fixtures',
    isActive: true,
  },
  {
    name: 'Plumber',
    defaultCompanyDailyRatePaise: 115000,
    defaultWorkerDailyWagePaise: 90000,
    description: 'Plumbing and pipefitting',
    isActive: true,
  },
  {
    name: 'Carpenter',
    defaultCompanyDailyRatePaise: 110000,
    defaultWorkerDailyWagePaise: 85000,
    description: 'Shuttering and woodwork',
    isActive: true,
  },
  {
    name: 'Welder',
    defaultCompanyDailyRatePaise: 120000,
    defaultWorkerDailyWagePaise: 90000,
    description: 'Fabrication and welding',
    isActive: true,
  },
];

export class DesignationController {
  static async list(req: Request, res: Response): Promise<void> {
    try {
      let designations = await Designation.find().sort({ name: 1 }).lean();

      if (designations.length === 0) {
        await Designation.insertMany(DEFAULT_DESIGNATIONS, { ordered: false }).catch(() => {});
        designations = await Designation.find().sort({ name: 1 }).lean();
      }

      // Aggregate worker counts for each designation
      const workerCounts = await Worker.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$designationId', count: { $sum: 1 } } },
      ]);

      const countMap = new Map<string, number>();
      for (const wc of workerCounts) {
        if (wc._id) {
          countMap.set(wc._id.toString(), wc.count);
        }
      }

      const result = designations.map((d) => ({
        ...d,
        activeWorkerCount: countMap.get(d._id.toString()) || 0,
      }));

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      console.error('[Designation List Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'DESIGNATION_FETCH_ERROR', message: 'Failed to fetch designations' },
      });
    }
  }

  static async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { name, defaultCompanyDailyRatePaise, defaultWorkerDailyWagePaise, description } = req.body;

      const existing = await Designation.findOne({ name: name.trim() });
      if (existing) {
        res.status(409).json({
          success: false,
          error: { code: 'DUPLICATE_DESIGNATION', message: 'Designation with this name already exists' },
        });
        return;
      }

      const designation = await Designation.create({
        name: name.trim(),
        defaultCompanyDailyRatePaise,
        defaultWorkerDailyWagePaise,
        description,
        isActive: true,
      });

      await AuditService.log({
        adminId: req.admin?.id || 'admin',
        action: 'DESIGNATION_CREATED',
        entity: 'Designation',
        entityId: designation._id.toString(),
        details: { name: designation.name },
      });

      res.status(201).json({
        success: true,
        data: designation,
      });
    } catch (err) {
      console.error('[Designation Create Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'DESIGNATION_CREATE_ERROR', message: 'Failed to create designation' },
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const designation = await Designation.findById(req.params.id);
      if (!designation) {
        res.status(404).json({
          success: false,
          error: { code: 'DESIGNATION_NOT_FOUND', message: 'Designation not found' },
        });
        return;
      }

      const associatedWorkers = await Worker.find({
        designationId: designation._id,
      }).select('name workerCode phone isActive');

      res.status(200).json({
        success: true,
        data: {
          designation,
          associatedWorkers,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'DESIGNATION_FETCH_ERROR', message: 'Failed to fetch designation' },
      });
    }
  }

  static async update(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const designation = await Designation.findById(req.params.id);
      if (!designation) {
        res.status(404).json({
          success: false,
          error: { code: 'DESIGNATION_NOT_FOUND', message: 'Designation not found' },
        });
        return;
      }

      const updates = req.body;
      if (updates.name) designation.name = updates.name.trim();
      if (updates.defaultCompanyDailyRatePaise !== undefined) {
        designation.defaultCompanyDailyRatePaise = updates.defaultCompanyDailyRatePaise;
      }
      if (updates.defaultWorkerDailyWagePaise !== undefined) {
        designation.defaultWorkerDailyWagePaise = updates.defaultWorkerDailyWagePaise;
      }
      if (updates.description !== undefined) designation.description = updates.description;
      if (updates.isActive !== undefined) designation.isActive = updates.isActive;

      await designation.save();

      await AuditService.log({
        adminId: req.admin?.id || 'admin',
        action: 'DESIGNATION_UPDATED',
        entity: 'Designation',
        entityId: designation._id.toString(),
        details: updates,
      });

      res.status(200).json({
        success: true,
        data: designation,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'DESIGNATION_UPDATE_ERROR', message: 'Failed to update designation' },
      });
    }
  }

  static async updateStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { isActive } = req.body;
      const designation = await Designation.findByIdAndUpdate(
        req.params.id,
        { isActive: Boolean(isActive) },
        { new: true }
      );

      if (!designation) {
        res.status(404).json({
          success: false,
          error: { code: 'DESIGNATION_NOT_FOUND', message: 'Designation not found' },
        });
        return;
      }

      await AuditService.log({
        adminId: req.admin?.id || 'admin',
        action: 'DESIGNATION_STATUS_CHANGED',
        entity: 'Designation',
        entityId: designation._id.toString(),
        details: { isActive },
      });

      res.status(200).json({
        success: true,
        data: designation,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'DESIGNATION_STATUS_ERROR', message: 'Failed to update status' },
      });
    }
  }
}
