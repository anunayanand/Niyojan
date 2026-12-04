import { Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  Admin,
  AdminSession,
  PasswordResetToken,
  ExpenseCategory,
} from '../models';
import { DEFAULT_EXPENSE_CATEGORIES } from '../constants';
import {
  comparePassword,
  hashPassword,
  generateAccessToken,
  generateRefreshToken,
  generateTokenHash,
} from '../utils/auth';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { emailService } from '../utils/email';
import { config } from '../config';
import { AuditService } from '../services/auditService';

export class AuthController {
  static async getSetupStatus(req: Request, res: Response): Promise<void> {
    try {
      if (mongoose.connection.readyState !== 1) {
        res.status(200).json({
          success: true,
          data: { needsSetup: false, dbConnected: false },
        });
        return;
      }
      const adminCount = await Admin.countDocuments();
      res.status(200).json({
        success: true,
        data: { needsSetup: adminCount === 0, dbConnected: true },
      });
    } catch {
      res.status(500).json({
        success: false,
        error: { code: 'SETUP_STATUS_ERROR', message: 'Failed to check setup status' },
      });
    }
  }

  static async setup(req: Request, res: Response): Promise<void> {
    try {
      if (mongoose.connection.readyState !== 1) {
        res.status(503).json({
          success: false,
          error: {
            code: 'DATABASE_DISCONNECTED',
            message: 'MongoDB is not connected. Please ensure database is running.',
          },
        });
        return;
      }

      const existingCount = await Admin.countDocuments();
      if (existingCount > 0) {
        res.status(403).json({
          success: false,
          error: {
            code: 'SETUP_ALREADY_COMPLETED',
            message: 'Administrator account already exists. Please sign in.',
          },
        });
        return;
      }

      const { name, email, password } = req.body as {
        name: string;
        email: string;
        password: string;
      };

      const passwordHash = await hashPassword(password);
      const admin = await Admin.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        role: 'admin',
        isActive: true,
        lastLoginAt: new Date(),
      });

      for (const catName of DEFAULT_EXPENSE_CATEGORIES) {
        await ExpenseCategory.findOneAndUpdate(
          { name: catName },
          { name: catName, isDefault: true },
          { upsert: true, new: true }
        );
      }

      const accessToken = generateAccessToken({
        adminId: admin._id.toString(),
        email: admin.email,
        role: admin.role,
      });

      const refreshToken = generateRefreshToken();
      const refreshTokenHash = generateTokenHash(refreshToken);
      const expiresAt = new Date(Date.now() + config.jwt.refreshExpiresDays * 24 * 60 * 60 * 1000);

      await AdminSession.create({
        adminId: admin._id.toString(),
        refreshTokenHash,
        expiresAt,
        deviceInfo: req.headers['user-agent'] || 'Mobile App Initial Setup',
        lastUsedAt: new Date(),
      });

      await AuditService.log({
        adminId: admin._id.toString(),
        action: 'ADMIN_INITIALIZED',
        entity: 'Admin',
        entityId: admin._id.toString(),
        details: { email: admin.email, name: admin.name, source: 'IN_APP_SETUP' },
        ipAddress: req.ip,
      });

      res.status(201).json({
        success: true,
        data: {
          accessToken,
          refreshToken,
          admin: {
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: admin.role,
          },
        },
      });
    } catch (err) {
      console.error('[Setup Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'SETUP_FAILED', message: 'Failed to create administrator account' },
      });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      // Check if MongoDB connection is active
      if (mongoose.connection.readyState !== 1) {
        res.status(503).json({
          success: false,
          error: {
            code: 'DATABASE_DISCONNECTED',
            message: 'MongoDB is not connected! Please configure MONGODB_URI in backend/.env with your MongoDB Atlas connection string and run "npm run seed:admin".',
          },
        });
        return;
      }

      const { email, password } = req.body;
      const normalizedEmail = email.toLowerCase().trim();

      const adminCount = await Admin.countDocuments();
      if (adminCount === 0) {
        res.status(400).json({
          success: false,
          error: {
            code: 'NO_ADMIN_EXISTS',
            message: 'No administrator account exists yet. Please run "npm run seed:admin" in the backend directory to create the initial admin account.',
          },
        });
        return;
      }

      const admin = await Admin.findOne({ email: normalizedEmail });
      if (!admin) {
        res.status(401).json({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        });
        return;
      }

      if (!admin.isActive) {
        res.status(403).json({
          success: false,
          error: { code: 'ACCOUNT_DEACTIVATED', message: 'Account is deactivated' },
        });
        return;
      }

      const isMatch = await comparePassword(password, admin.passwordHash);
      if (!isMatch) {
        res.status(401).json({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        });
        return;
      }

      // Generate Access Token (15 mins)
      const accessToken = generateAccessToken({
        adminId: admin._id.toString(),
        email: admin.email,
        role: admin.role,
      });

      // Generate Refresh Token (7 days)
      const refreshToken = generateRefreshToken();
      const refreshTokenHash = generateTokenHash(refreshToken);
      const expiresAt = new Date(Date.now() + config.jwt.refreshExpiresDays * 24 * 60 * 60 * 1000);

      // Create Session record
      await AdminSession.create({
        adminId: admin._id.toString(),
        refreshTokenHash,
        expiresAt,
        deviceInfo: req.headers['user-agent'] || 'Mobile App',
        lastUsedAt: new Date(),
      });

      // Update admin last login
      admin.lastLoginAt = new Date();
      await admin.save();

      await AuditService.log({
        adminId: admin._id.toString(),
        action: 'ADMIN_LOGIN',
        entity: 'Admin',
        entityId: admin._id.toString(),
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        data: {
          accessToken,
          refreshToken,
          admin: {
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: admin.role,
          },
        },
      });
    } catch (err) {
      console.error('[Login Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'LOGIN_FAILED', message: 'An error occurred during login' },
      });
    }
  }

  static async refresh(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        res.status(400).json({
          success: false,
          error: { code: 'REFRESH_TOKEN_REQUIRED', message: 'Refresh token is required' },
        });
        return;
      }

      const tokenHash = generateTokenHash(refreshToken);
      const session = await AdminSession.findOne({
        refreshTokenHash: tokenHash,
        revokedAt: { $exists: false },
        expiresAt: { $gt: new Date() },
      });

      if (!session) {
        res.status(401).json({
          success: false,
          error: { code: 'INVALID_REFRESH_TOKEN', message: 'Invalid or expired session. Please log in again.' },
        });
        return;
      }

      const admin = await Admin.findById(session.adminId);
      if (!admin || !admin.isActive) {
        res.status(401).json({
          success: false,
          error: { code: 'ADMIN_INACTIVE', message: 'Admin account is inactive' },
        });
        return;
      }

      // Rotate Refresh Token
      const newRefreshToken = generateRefreshToken();
      const newRefreshTokenHash = generateTokenHash(newRefreshToken);
      const expiresAt = new Date(Date.now() + config.jwt.refreshExpiresDays * 24 * 60 * 60 * 1000);

      // Invalidate old session and create new
      session.revokedAt = new Date();
      await session.save();

      await AdminSession.create({
        adminId: admin._id.toString(),
        refreshTokenHash: newRefreshTokenHash,
        expiresAt,
        deviceInfo: req.headers['user-agent'] || session.deviceInfo,
        lastUsedAt: new Date(),
      });

      const newAccessToken = generateAccessToken({
        adminId: admin._id.toString(),
        email: admin.email,
        role: admin.role,
      });

      res.status(200).json({
        success: true,
        data: {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        },
      });
    } catch (err) {
      console.error('[Refresh Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'REFRESH_FAILED', message: 'Error refreshing token' },
      });
    }
  }

  static async getPublicAdminInfo(req: Request, res: Response): Promise<void> {
    try {
      const admin = await Admin.findOne({ role: 'admin' }).select('name email');
      res.status(200).json({
        success: true,
        data: admin ? { name: admin.name, email: admin.email } : null,
      });
    } catch {
      res.status(200).json({
        success: true,
        data: null,
      });
    }
  }

  static async loginWithPin(req: Request, res: Response): Promise<void> {
    try {
      if (mongoose.connection.readyState !== 1) {
        res.status(503).json({
          success: false,
          error: {
            code: 'DATABASE_DISCONNECTED',
            message: 'MongoDB is not connected. Please ensure database is running.',
          },
        });
        return;
      }

      const { pin } = req.body;
      if (!pin || typeof pin !== 'string') {
        res.status(400).json({
          success: false,
          error: { code: 'PIN_REQUIRED', message: 'Please enter your PIN' },
        });
        return;
      }

      const admin = await Admin.findOne({ role: 'admin' });
      if (!admin) {
        res.status(404).json({
          success: false,
          error: { code: 'ADMIN_NOT_FOUND', message: 'Administrator account not found. Please run seed script.' },
        });
        return;
      }

      if (!admin.isActive) {
        res.status(403).json({
          success: false,
          error: { code: 'ACCOUNT_DEACTIVATED', message: 'Administrator account is deactivated' },
        });
        return;
      }

      // Check PIN
      let isMatch = false;
      if (admin.pinHash) {
        isMatch = await comparePassword(pin, admin.pinHash);
      } else {
        // If pinHash not yet set in DB, check against default config PIN (default 1234) and save hash
        const defaultPin = config.admin.pin || '1234';
        if (pin === defaultPin) {
          isMatch = true;
          admin.pinHash = await hashPassword(defaultPin);
          await admin.save();
        }
      }

      if (!isMatch) {
        res.status(401).json({
          success: false,
          error: { code: 'INVALID_PIN', message: 'Incorrect PIN. Please try again.' },
        });
        return;
      }

      // Generate Access Token (15 mins)
      const accessToken = generateAccessToken({
        adminId: admin._id.toString(),
        email: admin.email,
        role: admin.role,
      });

      // Generate Refresh Token (7 days)
      const refreshToken = generateRefreshToken();
      const refreshTokenHash = generateTokenHash(refreshToken);
      const expiresAt = new Date(Date.now() + config.jwt.refreshExpiresDays * 24 * 60 * 60 * 1000);

      // Create Session record
      await AdminSession.create({
        adminId: admin._id.toString(),
        refreshTokenHash,
        expiresAt,
        deviceInfo: req.headers['user-agent'] || 'Mobile App UPI-PIN',
        lastUsedAt: new Date(),
      });

      // Update admin last login
      admin.lastLoginAt = new Date();
      await admin.save();

      await AuditService.log({
        adminId: admin._id.toString(),
        action: 'ADMIN_PIN_LOGIN',
        entity: 'Admin',
        entityId: admin._id.toString(),
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        data: {
          accessToken,
          refreshToken,
          admin: {
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: admin.role,
          },
        },
      });
    } catch (err) {
      console.error('[PIN Login Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'LOGIN_FAILED', message: 'An error occurred during PIN login' },
      });
    }
  }

  static async changePin(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { currentPin, newPin } = req.body;
      if (!newPin || typeof newPin !== 'string' || newPin.length < 4 || newPin.length > 6) {
        res.status(400).json({
          success: false,
          error: { code: 'INVALID_PIN_FORMAT', message: 'PIN must be 4 to 6 digits' },
        });
        return;
      }

      const admin = await Admin.findById(req.admin?.id);
      if (!admin) {
        res.status(404).json({
          success: false,
          error: { code: 'ADMIN_NOT_FOUND', message: 'Administrator not found' },
        });
        return;
      }

      // Verify current PIN if admin already has one
      if (admin.pinHash) {
        const isMatch = await comparePassword(currentPin, admin.pinHash);
        if (!isMatch) {
          res.status(401).json({
            success: false,
            error: { code: 'INVALID_CURRENT_PIN', message: 'Current PIN is incorrect' },
          });
          return;
        }
      }

      admin.pinHash = await hashPassword(newPin);
      await admin.save();

      await AuditService.log({
        adminId: admin._id.toString(),
        action: 'ADMIN_PIN_CHANGED',
        entity: 'Admin',
        entityId: admin._id.toString(),
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        message: 'PIN updated successfully',
      });
    } catch (err) {
      console.error('[Change PIN Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'CHANGE_PIN_FAILED', message: 'Failed to change PIN' },
      });
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (refreshToken) {
        const tokenHash = generateTokenHash(refreshToken);
        await AdminSession.updateMany(
          { refreshTokenHash: tokenHash, revokedAt: { $exists: false } },
          { revokedAt: new Date() }
        );
      }

      res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (err) {
      console.error('[Logout Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'LOGOUT_ERROR', message: 'Error during logout' },
      });
    }
  }

  static async me(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const admin = await Admin.findById(req.admin?.id).select('-passwordHash');
      if (!admin) {
        res.status(404).json({
          success: false,
          error: { code: 'ADMIN_NOT_FOUND', message: 'Administrator not found' },
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          id: admin._id.toString(),
          name: admin.name,
          email: admin.email,
          role: admin.role,
          isActive: admin.isActive,
          lastLoginAt: admin.lastLoginAt,
          createdAt: admin.createdAt,
        },
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: { code: 'ME_ERROR', message: 'Failed to retrieve profile' },
      });
    }
  }

  static async updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { name } = req.body;
      const adminId = req.admin?.id;
      const admin = await Admin.findById(adminId);
      if (!admin) {
        res.status(404).json({
          success: false,
          error: { code: 'ADMIN_NOT_FOUND', message: 'Administrator not found' },
        });
        return;
      }

      admin.name = name.trim();
      await admin.save();

      await AuditService.log({
        adminId: admin._id.toString(),
        action: 'ADMIN_PROFILE_UPDATED',
        entity: 'Admin',
        entityId: admin._id.toString(),
        details: { name: admin.name },
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        data: {
          id: admin._id.toString(),
          name: admin.name,
          email: admin.email,
          role: admin.role,
          isActive: admin.isActive,
          lastLoginAt: admin.lastLoginAt,
          createdAt: admin.createdAt,
        },
      });
    } catch (err) {
      console.error('[UpdateProfile Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'PROFILE_UPDATE_ERROR', message: 'Failed to update profile' },
      });
    }
  }

  static async changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { currentPassword, newPassword } = req.body;
      const adminId = req.admin?.id;

      const admin = await Admin.findById(adminId);
      if (!admin) {
        res.status(404).json({
          success: false,
          error: { code: 'ADMIN_NOT_FOUND', message: 'Admin not found' },
        });
        return;
      }

      const isMatch = await comparePassword(currentPassword, admin.passwordHash);
      if (!isMatch) {
        res.status(400).json({
          success: false,
          error: { code: 'INVALID_CURRENT_PASSWORD', message: 'Current password is incorrect' },
        });
        return;
      }

      // Hash new password
      admin.passwordHash = await hashPassword(newPassword);
      admin.passwordChangedAt = new Date();
      await admin.save();

      // Revoke all existing sessions so admin must log in again with new password
      await AdminSession.updateMany(
        { adminId: admin._id.toString(), revokedAt: { $exists: false } },
        { revokedAt: new Date() }
      );

      await AuditService.log({
        adminId: admin._id.toString(),
        action: 'ADMIN_CHANGE_PASSWORD',
        entity: 'Admin',
        entityId: admin._id.toString(),
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        message: 'Password changed successfully. Please log in again with your new password.',
      });
    } catch (err) {
      console.error('[ChangePassword Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'CHANGE_PASSWORD_ERROR', message: 'Failed to change password' },
      });
    }
  }

  static async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      const normalizedEmail = email.toLowerCase().trim();

      const admin = await Admin.findOne({ email: normalizedEmail });

      // Always return success response to prevent email enumeration
      if (!admin || !admin.isActive) {
        res.status(200).json({
          success: true,
          message: 'If the email is registered, a password recovery link has been sent.',
        });
        return;
      }

      // Generate 15-minute recovery token
      const rawToken = generateRefreshToken();
      const tokenHash = generateTokenHash(rawToken);
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

      // Invalidate existing tokens for this admin
      await PasswordResetToken.updateMany(
        { adminId: admin._id.toString(), usedAt: { $exists: false } },
        { usedAt: new Date() }
      );

      await PasswordResetToken.create({
        adminId: admin._id.toString(),
        tokenHash,
        expiresAt,
      });

      // Send email
      await emailService.sendPasswordResetEmail(admin.email, rawToken);

      await AuditService.log({
        adminId: admin._id.toString(),
        action: 'PASSWORD_RESET_REQUESTED',
        entity: 'Admin',
        entityId: admin._id.toString(),
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        message: 'If the email is registered, a password recovery link has been sent.',
      });
    } catch (err) {
      console.error('[ForgotPassword Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'FORGOT_PASSWORD_ERROR', message: 'Failed to process request' },
      });
    }
  }

  static async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { token, newPassword } = req.body;
      const tokenHash = generateTokenHash(token);

      const resetDoc = await PasswordResetToken.findOne({
        tokenHash,
        usedAt: { $exists: false },
        expiresAt: { $gt: new Date() },
      });

      if (!resetDoc) {
        res.status(400).json({
          success: false,
          error: { code: 'INVALID_OR_EXPIRED_TOKEN', message: 'Recovery token is invalid or has expired' },
        });
        return;
      }

      const admin = await Admin.findById(resetDoc.adminId);
      if (!admin || !admin.isActive) {
        res.status(400).json({
          success: false,
          error: { code: 'INVALID_ADMIN', message: 'Administrator account not active' },
        });
        return;
      }

      admin.passwordHash = await hashPassword(newPassword);
      admin.passwordChangedAt = new Date();
      await admin.save();

      // Mark token used
      resetDoc.usedAt = new Date();
      await resetDoc.save();

      // Invalidate all active sessions
      await AdminSession.updateMany(
        { adminId: admin._id.toString(), revokedAt: { $exists: false } },
        { revokedAt: new Date() }
      );

      await AuditService.log({
        adminId: admin._id.toString(),
        action: 'PASSWORD_RESET_COMPLETED',
        entity: 'Admin',
        entityId: admin._id.toString(),
        ipAddress: req.ip,
      });

      res.status(200).json({
        success: true,
        message: 'Password has been reset successfully. Please log in with your new password.',
      });
    } catch (err) {
      console.error('[ResetPassword Error]', err);
      res.status(500).json({
        success: false,
        error: { code: 'RESET_PASSWORD_ERROR', message: 'Failed to reset password' },
      });
    }
  }
}
