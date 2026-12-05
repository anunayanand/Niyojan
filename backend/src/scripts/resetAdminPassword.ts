import { connectDB, disconnectDB } from '../utils/db';
import { Admin, AdminSession } from '../models';
import { hashPassword } from '../utils/auth';
import { AuditService } from '../services/auditService';

async function resetAdminPassword() {
  const args = process.argv.slice(2);
  const newPassword = args[0];

  if (!newPassword || newPassword.length < 6) {
    console.error('Error: Please provide a new password of at least 6 characters.');
    console.error('Usage: npm run admin:reset-password -- "YourNewPassword123"');
    process.exit(1);
  }

  try {
    console.log('[Emergency Reset] Connecting to database...');
    await connectDB();

    const admin = await Admin.findOne({ role: 'admin' });
    if (!admin) {
      console.error('[Emergency Reset] No administrator found to reset password for.');
      process.exit(1);
      return;
    }

    console.log(`[Emergency Reset] Found administrator: ${admin.email}`);
    const passwordHash = await hashPassword(newPassword);

    admin.passwordHash = passwordHash;
    admin.passwordChangedAt = new Date();
    await admin.save();

    // Revoke all existing sessions
    await AdminSession.updateMany(
      { adminId: admin._id.toString(), revokedAt: { $exists: false } },
      { revokedAt: new Date() }
    );

    await AuditService.log({
      adminId: admin._id.toString(),
      action: 'ADMIN_EMERGENCY_PASSWORD_RESET',
      entity: 'Admin',
      entityId: admin._id.toString(),
      details: { email: admin.email, source: 'CLI' },
    });

    console.log('[Emergency Reset] Administrator password successfully reset and all sessions revoked.');
  } catch (err) {
    console.error('[Emergency Reset] Error resetting password:', err);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

resetAdminPassword();
