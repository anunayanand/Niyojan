import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { requireAuth } from '../middleware/authMiddleware';
import { authRateLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validateRequest';
import {
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../validators';

const router = Router();

router.get('/public-admin', AuthController.getPublicAdminInfo);
router.post('/login-pin', authRateLimiter, AuthController.loginWithPin);
router.post('/change-pin', requireAuth, AuthController.changePin);
router.post('/login', authRateLimiter, validateBody(loginSchema), AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);
router.get('/me', requireAuth, AuthController.me);
router.patch('/change-password', requireAuth, validateBody(changePasswordSchema), AuthController.changePassword);
router.post('/forgot-password', authRateLimiter, validateBody(forgotPasswordSchema), AuthController.forgotPassword);
router.post('/reset-password', authRateLimiter, validateBody(resetPasswordSchema), AuthController.resetPassword);

export default router;
