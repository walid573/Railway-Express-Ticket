import { Router } from 'express';
import { registerSchema, loginSchema } from '../../shared/validation/schemas';
import { validate } from '../../shared/middleware/validation';
import { authRateLimit } from '../../shared/middleware/rateLimit';
import { authMiddleware } from '../../shared/middleware/auth';

const router = Router();

// Apply auth rate limiting to all auth routes
router.use(authRateLimit);

// POST /auth/register
router.post(
  '/register',
  validate(registerSchema),
  async (req, res, next) => {
    try {
      // TODO: Implement registration logic
      res.status(501).json({ error: { code: 'NOT_IMPLEMENTED', message: 'Registration not yet implemented' } });
    } catch (error) {
      next(error);
    }
  }
);

// POST /auth/login
router.post(
  '/login',
  validate(loginSchema),
  async (req, res, next) => {
    try {
      // TODO: Implement login logic
      res.status(501).json({ error: { code: 'NOT_IMPLEMENTED', message: 'Login not yet implemented' } });
    } catch (error) {
      next(error);
    }
  }
);

// GET /auth/me - Get current user profile
router.get(
  '/me',
  authMiddleware(),
  async (req, res, next) => {
    try {
      // TODO: Return current user profile
      res.status(501).json({ error: { code: 'NOT_IMPLEMENTED', message: 'Get profile not yet implemented' } });
    } catch (error) {
      next(error);
    }
  }
);

export default router;