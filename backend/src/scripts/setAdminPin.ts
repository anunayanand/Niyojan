import { connectDB, disconnectDB } from '../utils/db';
import { Admin, AdminSession } from '../models';
import { hashPassword } from '../utils/auth';
import { AuditService } from '../services/auditService';

async function setAdminPin() {
  const args = process.argv.slice(2);
  const newPin = args[0] || '1234';

  if (!newPin || newPin.length < 4 || newPin.length > 6 || !/^\d+$/.test(newPin)) {
    console.error('Error: PIN must be 4 to 6 numeric digits (e.g. 1234).');
    console.error('Usage: npm run admin:set-pin -- 1234');
    process.exit(1);
  }

  try {
    console.log('[PIN Setup] Connecting to database...');
    await connectDB();

    const admin = await Admin.findOne({ role: 'admin' });
    if (!admin) {
      console.error('[PIN Setup] No administrator account found in database. Run npm run seed:admin first.');
      process.exit(1);
      return;
    }

    console.log(`[PIN Setup] Setting UPI-style PIN for administrator: ${admin.email}`);
    const pinHash = await hashPassword(newPin);

    admin.pinHash = pinHash;
    await admin.save();

    await AuditService.log({
      adminId: admin._id.toString(),
      action: 'ADMIN_PIN_UPDATED_CLI',
      entity: 'Admin',
      entityId: admin._id.toString(),
      details: { email: admin.email, pinLength: newPin.length },
    });

    console.log(`[PIN Setup] ✅ PIN set successfully to: ${newPin}`);
    console.log('[PIN Setup] You can now log in using this 4-digit PIN on the mobile app!');
  } catch (err) {
    console.error('[PIN Setup] Error setting PIN:', err);
    process.exit(1);
  } finally {
    await disconnectDB();
  }
}

setAdminPin();
