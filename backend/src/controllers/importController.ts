import { Request, Response } from 'express';
import XLSX from 'xlsx';
import {
  Worker,
  Designation,
  Attendance,
  WorkerTransaction,
  Expense,
  ExpenseCategory,
  ImportBatch,
} from '../models';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { ATTENDANCE_STATUS, WORKER_TRANSACTION_TYPES, PAYMENT_METHODS } from '../constants';
import { AuditService } from '../services/auditService';

export class ImportController {
  static async preview(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          error: { code: 'FILE_REQUIRED', message: 'Please upload an Excel workbook (.xlsx or .xls)' },
        });
        return;
      }

      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const sheetNames = workbook.SheetNames;

      const sheetsPreview = sheetNames.map((name) => {
        const sheet = workbook.Sheets[name];
        const json = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });
        const headers = ((json[0] as unknown) as string[]) || [];
        const sampleRows = json.slice(1, 6);
        return {
          sheetName: name,
          rowCount: Math.max(0, json.length - 1),
          headers,
          sampleRows,
        };
      });

      res.status(200).json({
        success: true,
        data: {
          fileName: req.file.originalname,
          sheetNames,
          sheets: sheetsPreview,
        },
      });
    } catch (err) {
      console.error('[Import Preview Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'IMPORT_PREVIEW_ERROR', message: 'Failed to preview workbook' },
      });
    }
  }

  static async validate(req: Request, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          error: { code: 'FILE_REQUIRED', message: 'Excel file required' },
        });
        return;
      }

      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const errors: Array<{ sheet: string; row: number; field?: string; message: string }> = [];

      // Validate Workers Sheet if present
      if (workbook.SheetNames.includes('Workers') || workbook.SheetNames.includes('Worker Details')) {
        const sheetName = workbook.SheetNames.includes('Workers') ? 'Workers' : 'Worker Details';
        const rows = XLSX.utils.sheet_to_json<any>(workbook.Sheets[sheetName]);
        const seenCodes = new Set<string>();

        rows.forEach((row, idx) => {
          const rowNum = idx + 2;
          const code = (row['Worker Code'] || row['workerCode'] || '').toString().trim().toUpperCase();
          const name = (row['Full Name'] || row['name'] || '').toString().trim();
          const phone = (row['Phone'] || row['phone'] || '').toString().trim();

          if (!code) {
            errors.push({ sheet: sheetName, row: rowNum, field: 'Worker Code', message: 'Worker Code is required' });
          } else if (seenCodes.has(code)) {
            errors.push({ sheet: sheetName, row: rowNum, field: 'Worker Code', message: `Duplicate Worker Code in file: ${code}` });
          } else {
            seenCodes.add(code);
          }

          if (!name) {
            errors.push({ sheet: sheetName, row: rowNum, field: 'Full Name', message: 'Worker Name is required' });
          }
          if (!phone) {
            errors.push({ sheet: sheetName, row: rowNum, field: 'Phone', message: 'Phone number is required' });
          }
        });
      }

      res.status(200).json({
        success: true,
        data: {
          isValid: errors.length === 0,
          errorCount: errors.length,
          errors,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'VALIDATE_ERROR', message: 'Validation failed' },
      });
    }
  }

  static async confirm(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          error: { code: 'FILE_REQUIRED', message: 'Excel file required' },
        });
        return;
      }

      const adminId = req.admin?.id || 'admin';
      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const errors: Array<{ sheet: string; row: number; field?: string; message: string }> = [];
      let totalRows = 0;
      let importedRows = 0;

      // 1. Import Designations
      if (workbook.SheetNames.includes('Designations')) {
        const rows = XLSX.utils.sheet_to_json<any>(workbook.Sheets['Designations']);
        for (let i = 0; i < rows.length; i++) {
          totalRows++;
          const row = rows[i];
          const name = (row['Designation Name'] || row['name'] || '').toString().trim();
          const companyRate = parseFloat(row['Default Company Rate (INR)'] || row['companyRate'] || '0');
          const workerWage = parseFloat(row['Default Worker Wage (INR)'] || row['workerWage'] || '0');

          if (!name) continue;

          await Designation.findOneAndUpdate(
            { name },
            {
              name,
              defaultCompanyDailyRatePaise: Math.round(companyRate * 100),
              defaultWorkerDailyWagePaise: Math.round(workerWage * 100),
              isActive: true,
            },
            { upsert: true, new: true }
          );
          importedRows++;
        }
      }

      // 2. Import Workers
      const workerSheetName = workbook.SheetNames.find((s) => s === 'Workers' || s === 'Worker Details');
      if (workerSheetName) {
        const rows = XLSX.utils.sheet_to_json<any>(workbook.Sheets[workerSheetName]);
        const defaultDes = await Designation.findOne();

        for (let i = 0; i < rows.length; i++) {
          totalRows++;
          const row = rows[i];
          const workerCode = (row['Worker Code'] || row['workerCode'] || '').toString().trim().toUpperCase();
          const name = (row['Full Name'] || row['name'] || '').toString().trim();
          const phone = (row['Phone'] || row['phone'] || '').toString().trim();
          const companyRate = parseFloat(row['Company Daily Rate (INR)'] || row['companyRate'] || '0');
          const workerWage = parseFloat(row['Worker Daily Wage (INR)'] || row['workerWage'] || '0');

          if (!workerCode || !name || !phone) {
            errors.push({ sheet: workerSheetName, row: i + 2, message: 'Missing required worker fields' });
            continue;
          }

          let designationId = defaultDes?._id;
          const desName = (row['Designation'] || row['designation'] || '').toString().trim();
          if (desName) {
            const des = await Designation.findOne({ name: desName });
            if (des) designationId = des._id;
          }

          await Worker.findOneAndUpdate(
            { workerCode },
            {
              workerCode,
              name,
              phone,
              designationId,
              companyDailyRatePaise: Math.round(companyRate * 100),
              workerDailyWagePaise: Math.round(workerWage * 100),
              isActive: true,
            },
            { upsert: true, new: true }
          );
          importedRows++;
        }
      }

      // Create import batch record
      const batch = await ImportBatch.create({
        fileName: req.file.originalname,
        fileType: 'xlsx',
        totalRows,
        importedRows,
        failedRows: errors.length,
        rowErrors: errors,
      });

      await AuditService.log({
        adminId,
        action: 'HISTORICAL_EXCEL_IMPORTED',
        entity: 'ImportBatch',
        entityId: batch._id.toString(),
        details: { totalRows, importedRows, failedRows: errors.length },
      });

      res.status(200).json({
        success: true,
        data: {
          batchId: batch._id,
          totalRows,
          importedRows,
          failedRows: errors.length,
          errors,
        },
      });
    } catch (err) {
      console.error('[Import Confirm Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'IMPORT_CONFIRM_ERROR', message: 'Failed to import workbook' },
      });
    }
  }
}
