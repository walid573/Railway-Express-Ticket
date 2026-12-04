import { Router } from "express";
import { journeyIdParamSchema } from "../../shared/validation/schemas";
import { validate } from "../../shared/middleware/validation";
import { authMiddleware, requireRole } from "../../shared/middleware/auth";
import { apiRateLimit } from "../../shared/middleware/rateLimit";
import { UserRole } from "../../shared/types";

const router = Router();

router.use(apiRateLimit);
router.use(authMiddleware());
router.use(requireRole(UserRole.OPERATOR, UserRole.ADMIN));

router.get(
  "/journey/:journeyId",
  validate(journeyIdParamSchema),
  async (req, res, next) => {
    try {
      // TODO: Implement seat listing for admin
      res.status(501).json({ error: { code: "NOT_IMPLEMENTED", message: "Seat listing not yet implemented" } });
    } catch (error) {
      next(error);
    }
  }
);

export default router;