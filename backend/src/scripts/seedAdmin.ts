import { connectDB, disconnectDB } from '../utils/db';
import { Admin, ExpenseCategory } from '../models';
import { hashPassword } from '../utils/auth';
import { config } from '../config';
import { DEFAULT_EXPENSE_CATEGORIES } from '../constants';
import { AuditService } from '../services/auditService';

async function seedAdmin() {
  try {
    console.log('[Seed] Connecting to database...');
    await connectDB();

    const existingAdminCount = await Admin.countDocuments();
    if (existingAdminCount > 0) {
      const existing = await Admin.findOne();
      console.log(`[Seed] Administrator account already exists: ${existing?.email}. No action taken.`);
      return;
    }

    const email = config.admin.email;
    const name = config.admin.name;
    const initialPassword = config.admin.initialPassword;

    console.log(`[Seed] Creating initial administrator: ${name} (${email})...`);
    const passwordHash = await hashPassword(initialPassword);

    const admin = await Admin.create({
      name,
      email,
      passwordHash,
      role: 'admin',
      isActive: true,
    });

    console.log(`[Seed] Administrator created successfully with ID: ${admin._id}`);

    // Seed default expense categories if needed
    for (const catName of DEFAULT_EXPENSE_CATEGORIES) {
      await ExpenseCategory.findOneAndUpdate(
        { name: catName },
        { name: catName, isDefault: true },
        { upsert: true, new: true }
      );
    }
    console.log('[Seed] Default expense categories initialized.');

    await AuditService.log({
      adminId: admin._id.toString(),
      action: 'ADMIN_INITIALIZED',
      entity: 'Admin',
      entityId: admin._id.toString(),
      details: { email: admin.email, name: admin.name },
    });

    console.log('[Seed] Done!');
  } catch (err) {
    console.error('[Seed] Error seeding admin:', err);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

seedAdmin();
