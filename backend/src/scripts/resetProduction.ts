import { connectDB, disconnectDB } from '../utils/db';
import {
  Admin,
  AdminSession,
  PasswordResetToken,
  Designation,
  Worker,
  Attendance,
  WorkerTransaction,
  BillingPeriod,
  CompanyPayment,
  PaymentAllocation,
  Expense,
  ExpenseCategory,
  AuditLog,
  Settings,
  ImportBatch,
  Note,
} from '../models';
import { DEFAULT_EXPENSE_CATEGORIES } from '../constants';

async function resetForProduction() {
  try {
    console.log('[Production Reset] Connecting to database...');
    await connectDB();

    console.log('[Production Reset] Clearing all dummy & test collections...');
    await Promise.all([
      Worker.deleteMany({}),
      Designation.deleteMany({}),
      Attendance.deleteMany({}),
      WorkerTransaction.deleteMany({}),
      BillingPeriod.deleteMany({}),
      CompanyPayment.deleteMany({}),
      PaymentAllocation.deleteMany({}),
      Expense.deleteMany({}),
      ExpenseCategory.deleteMany({}),
      AuditLog.deleteMany({}),
      ImportBatch.deleteMany({}),
      Note.deleteMany({}),
      Admin.deleteMany({}),
      AdminSession.deleteMany({}),
      PasswordResetToken.deleteMany({}),
      Settings.deleteMany({}),
    ]);

    // Seed default expense categories only (no dummy transactions/workers/admins)
    for (const catName of DEFAULT_EXPENSE_CATEGORIES) {
      await ExpenseCategory.create({ name: catName, isDefault: true });
    }

    console.log('[Production Reset] Database wiped clean for production.');
    console.log('[Production Reset] Open the Niyojan app to create your administrator account.');
  } catch (err) {
    console.error('[Production Reset] Error:', err);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

resetForProduction();
