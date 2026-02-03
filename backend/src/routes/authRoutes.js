import { Router } from 'express';
import { body } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import { register, login, me, updateSettings, logout, requestPasswordChange, verifyOTP, changePassword, forgotPasswordRequest, resetPasswordWithOTP } from '../controllers/authController.js';

const router = Router();

router.post(
  '/register',
  [
    body('name').notEmpty().withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
    body('currency').optional().isString()
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required')
  ],
  login
);

router.get('/me', authMiddleware, me);
router.put('/settings', authMiddleware, [body('currency').isString()], updateSettings);
router.post('/logout', authMiddleware, logout);

// Password change routes (authenticated)
router.post('/request-password-change', authMiddleware, requestPasswordChange);
router.post('/verify-otp', authMiddleware, [body('otp').isString().isLength({ min: 6, max: 6 })], verifyOTP);
router.post(
  '/change-password',
  authMiddleware,
  [
    body('otp').isString().isLength({ min: 6, max: 6 }),
    body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  changePassword
);

// Forgot password routes (public - no authentication)
router.post(
  '/forgot-password',
  [body('email').isEmail().withMessage('Valid email required')],
  forgotPasswordRequest
);
router.post(
  '/reset-password',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('otp').isString().isLength({ min: 6, max: 6 }),
    body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  resetPasswordWithOTP
);

export default router;