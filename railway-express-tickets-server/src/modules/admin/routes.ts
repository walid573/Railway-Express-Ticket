import { Router } from 'express';
import { bookingIdParamSchema, updateUserRoleSchema } from '../../shared/validation/schemas.js';
import { validate } from '../../shared/middleware/validation.js';
import { authMiddleware, requireRole } from '../../shared/middleware/auth.js';

const router = Router();
router.use(authMiddleware());
router.use(requireRole(UserRole.OPERATOR, UserRole.ADMIN));

// GET /admin/bookings - List all bookings (admin view)
router.get(
  '/bookings',
  async (req, res, next) => {
    try {
      // TODO: Implement admin booking list
      res.status(501).json({ error: { code: 'NOT_IMPLEMENTED', message: 'Admin booking list not yet implemented' } });
    } catch (error) {
      next(error);
    }
  }
);

// GET /admin/bookings/:bookingId - Get booking detail (admin view)
router.get(
  '/bookings/:bookingId',
  validate(bookingIdParamSchema),
  async (req, res, next) => {
    try {
      // TODO: Implement admin booking detail
      res.status(501).json({ error: { code: 'NOT_IMPLEMENTED', message: 'Admin booking detail not yet implemented' } });
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /admin/bookings/:bookingId/status - Change booking status (admin only)
router.patch(
  '/bookings/:bookingId/status',
  validate(bookingIdParamSchema),
  async (req, res, next) => {
    try {
      // TODO: Implement booking status change
      res.status(501).json({ error: { code: 'NOT_IMPLEMENTED', message: 'Change booking status not yet implemented' } });
    } catch (error) {
      next(error);
    }
  }
);

export default router;