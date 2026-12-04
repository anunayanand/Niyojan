import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/auth';
import { Admin } from '../models';

export interface AuthenticatedRequest extends Request {
  admin?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      res.status(401).json({
        success: false,
        error: { code: 'TOKEN_EXPIRED_OR_INVALID', message: 'Access token expired or invalid' },
      });
      return;
    }

    const admin = await Admin.findById(decoded.adminId);
    if (!admin || !admin.isActive) {
      res.status(401).json({
        success: false,
        error: { code: 'ADMIN_NOT_ACTIVE', message: 'Administrator account is deactivated or not found' },
      });
      return;
    }

    req.admin = {
      id: admin._id.toString(),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'AUTH_INTERNAL_ERROR', message: 'Authentication processing error' },
    });
  }
}
