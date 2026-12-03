import { Router } from 'express';
import { journeyIdParamSchema } from '../../shared/validation/schemas.js';
import { validate } from '../../shared/middleware/validation.js';
import { authMiddleware, requireRole } from '../../shared/middleware/auth.js';
import { apiRateLimit } from '../../shared/middleware/rateLimit.js';
import { UserRole } from '../../shared/types.js';

const router = Router();
router.use(apiRateLimit);
router.use(authMiddleware());
router.use(requireRole(UserRole.OPERATOR, UserRole.ADMIN));

// GET /seats/journey/:journeyId - Get all seats for a journey (admin view)
router.get(
  '/journey/:journeyId',
  validate(journeyIdParamSchema),
  async (req, res, next) => {
    try {
      // TODO: Implement seat listing for admin
      res.status(501).json({ error: { code: 'NOT_IMPLEMENTED', message: 'Seat listing not yet implemented' } });
    } catch (error) {
      next(error);
    }
  }
);

export default router;