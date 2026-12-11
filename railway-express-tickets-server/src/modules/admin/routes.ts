import { Router } from "express";
import adminController from "./admin.controller";
import { authMiddleware, requireRole } from "@/shared/middleware/auth";
import { validate } from "@/shared/middleware/validation";
import { updateUserRoleSchema } from "@/shared/validation/schemas";
import { UserRole } from "@/shared/types";

const router = Router();

// Every admin route requires a verified admin session.
router.use(authMiddleware(), requireRole(UserRole.ADMIN));

router.get("/stats", adminController.getDashboardStats);
router.get("/users", adminController.getAllUsers);
router.get("/users/:id", adminController.getUserById);
router.patch("/users/:id/role", validate(updateUserRoleSchema), adminController.updateUserRole);

export default router;