import { Request, Response } from 'express';
import { Expense, ExpenseCategory } from '../models';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { AuditService } from '../services/auditService';

export class ExpenseController {
  static async list(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId, startDate, endDate, isPaid } = req.query as {
        categoryId?: string;
        startDate?: string;
        endDate?: string;
        isPaid?: string;
      };

      const filter: Record<string, unknown> = {};
      if (categoryId) filter.categoryId = categoryId;
      if (isPaid !== undefined && isPaid !== '') filter.isPaid = isPaid === 'true';
      if (startDate && endDate) {
        filter.expenseDate = {
          $gte: new Date(startDate),
          $lte: new Date(`${endDate}T23:59:59.999Z`),
        };
      }

      const expenses = await Expense.find(filter)
        .populate('categoryId', 'name')
        .sort({ expenseDate: -1 });

      res.status(200).json({
        success: true,
        data: expenses,
      });
    } catch (err) {
      console.error('[Expense List Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'EXPENSE_FETCH_ERROR', message: 'Failed to fetch expenses' },
      });
    }
  }

  static async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const {
        title,
        categoryId,
        amountPaise,
        expenseDate,
        paymentMethod,
        description,
        receiptUrl,
        isPaid,
      } = req.body;
      const adminId = req.admin?.id || 'admin';

      const category = await ExpenseCategory.findById(categoryId);
      if (!category) {
        res.status(404).json({
          success: false,
          error: { code: 'CATEGORY_NOT_FOUND', message: 'Expense category not found' },
        });
        return;
      }

      const expense = await Expense.create({
        title: title.trim(),
        categoryId,
        amountPaise,
        expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
        paymentMethod,
        description,
        receiptUrl,
        isPaid: isPaid !== undefined ? Boolean(isPaid) : true,
      });

      await AuditService.log({
        adminId,
        action: 'EXPENSE_CREATED',
        entity: 'Expense',
        entityId: expense._id.toString(),
        details: { title: expense.title, amountPaise: expense.amountPaise },
      });

      res.status(201).json({
        success: true,
        data: expense,
      });
    } catch (err) {
      console.error('[Expense Create Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'EXPENSE_CREATE_ERROR', message: 'Failed to create expense' },
      });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const expense = await Expense.findById(req.params.id).populate('categoryId');
      if (!expense) {
        res.status(404).json({
          success: false,
          error: { code: 'EXPENSE_NOT_FOUND', message: 'Expense not found' },
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: expense,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'EXPENSE_FETCH_ERROR', message: 'Failed to fetch expense' },
      });
    }
  }

  static async update(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const expense = await Expense.findById(req.params.id);
      if (!expense) {
        res.status(404).json({
          success: false,
          error: { code: 'EXPENSE_NOT_FOUND', message: 'Expense not found' },
        });
        return;
      }

      const updates = req.body;
      if (updates.title) expense.title = updates.title.trim();
      if (updates.categoryId) expense.categoryId = updates.categoryId;
      if (updates.amountPaise !== undefined) expense.amountPaise = updates.amountPaise;
      if (updates.expenseDate) expense.expenseDate = new Date(updates.expenseDate);
      if (updates.paymentMethod) expense.paymentMethod = updates.paymentMethod;
      if (updates.description !== undefined) expense.description = updates.description;
      if (updates.receiptUrl !== undefined) expense.receiptUrl = updates.receiptUrl;
      if (updates.isPaid !== undefined) expense.isPaid = updates.isPaid;

      await expense.save();

      await AuditService.log({
        adminId: req.admin?.id || 'admin',
        action: 'EXPENSE_UPDATED',
        entity: 'Expense',
        entityId: expense._id.toString(),
        details: updates,
      });

      res.status(200).json({
        success: true,
        data: expense,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'EXPENSE_UPDATE_ERROR', message: 'Failed to update expense' },
      });
    }
  }

  static async getSummary(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
      const filter: Record<string, unknown> = {};

      if (startDate && endDate) {
        filter.expenseDate = {
          $gte: new Date(startDate),
          $lte: new Date(`${endDate}T23:59:59.999Z`),
        };
      }

      const expenses = await Expense.find(filter).populate('categoryId');

      let totalExpensesPaise = 0;
      let totalPaidPaise = 0;
      const categoryMap = new Map<string, { categoryId: string; name: string; amountPaise: number; count: number }>();

      for (const e of expenses) {
        totalExpensesPaise += e.amountPaise;
        if (e.isPaid) totalPaidPaise += e.amountPaise;

        const cat = e.categoryId as any;
        const catId = cat ? cat._id.toString() : 'uncategorized';
        const catName = cat ? cat.name : 'Uncategorized';

        if (!categoryMap.has(catId)) {
          categoryMap.set(catId, { categoryId: catId, name: catName, amountPaise: 0, count: 0 });
        }
        const item = categoryMap.get(catId)!;
        item.amountPaise += e.amountPaise;
        item.count += 1;
      }

      res.status(200).json({
        success: true,
        data: {
          totalExpensesPaise,
          totalPaidPaise,
          count: expenses.length,
          categories: Array.from(categoryMap.values()),
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'EXPENSE_SUMMARY_ERROR', message: 'Failed to calculate expense summary' },
      });
    }
  }

  static async getCategories(req: Request, res: Response): Promise<void> {
    try {
      let categories = await ExpenseCategory.find().sort({ name: 1 });
      if (categories.length === 0) {
        const defaults = [
          'Materials',
          'Fuel',
          'Travel',
          'Tools',
          'Equipment',
          'Food',
          'Office',
          'Miscellaneous',
        ].map((name) => ({ name, isDefault: true }));
        await ExpenseCategory.insertMany(defaults, { ordered: false }).catch(() => {});
        categories = await ExpenseCategory.find().sort({ name: 1 });
      }
      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'CATEGORIES_FETCH_ERROR', message: 'Failed to fetch categories' },
      });
    }
  }

  static async createCategory(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { name } = req.body;
      if (!name || !name.trim()) {
        res.status(400).json({
          success: false,
          error: { code: 'NAME_REQUIRED', message: 'Category name is required' },
        });
        return;
      }

      const existing = await ExpenseCategory.findOne({ name: name.trim() });
      if (existing) {
        res.status(409).json({
          success: false,
          error: { code: 'DUPLICATE_CATEGORY', message: 'Category already exists' },
        });
        return;
      }

      const category = await ExpenseCategory.create({
        name: name.trim(),
        isDefault: false,
      });

      res.status(201).json({
        success: true,
        data: category,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'CATEGORY_CREATE_ERROR', message: 'Failed to create category' },
      });
    }
  }
}
