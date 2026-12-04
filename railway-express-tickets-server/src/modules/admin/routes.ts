import { Router } from "express";
import adminController from "./admin.controller";

const router = Router();

router.get("/users", adminController.getAllUsers);
router.get("/users/:id", adminController.getUserById);
router.patch("/users/:id/role", adminController.updateUserRole);

export default router;