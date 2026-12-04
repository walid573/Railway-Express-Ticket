import { Router } from "express";
import adminController from "./admin.controller";

export const adminRouter = Router();

adminRouter.get("/users", adminController.getAllUsers);
adminRouter.get("/users/:id", adminController.getUserById);
adminRouter.patch("/users/:id/role", adminController.updateUserRole);