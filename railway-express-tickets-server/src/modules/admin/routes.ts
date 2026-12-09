import { Router } from "express";
import adminController from "./admin.controller";
import { authMiddleware, requireRole } from "@/shared/middleware/auth";
import { UserRole } from "@/shared/types";

const router = Router();

router.get("/stats", authMiddleware(), requireRole(UserRole.ADMIN), adminController.getDashboardStats);
router.get("/users", adminController.getAllUsers);
router.get("/users/:id", adminController.getUserById);
router.patch("/users/:id/role", adminController.updateUserRole);

export default router;