import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import adminService from "./admin.service";

/** Never return raw user documents: they may contain password hashes. */
const serializeUser = (user: {
  id: string;
  email: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: user.id,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const getAllUsers = async (req: Request, res: Response) => {
  const users = await adminService.getAllUsers();
  res.json({ users: users.map(serializeUser), total: users.length, page: 1, pageSize: 10 });
};

const getUserById = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!ObjectId.isValid(id)) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid user id" } });
    return;
  }
  const user = await adminService.getUserById(id);
  if (!user) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
    return;
  }
  res.json({ user: serializeUser(user) });
};

const updateUserRole = async (req: Request, res: Response) => {
  const { role } = req.body as { role: string };
  const user = await adminService.updateUserRole(String(req.params.id), role as "passenger" | "operator" | "admin");
  if (!user) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
    return;
  }
  res.json({ user: serializeUser(user) });
};

const getDashboardStats = async (_req: Request, res: Response) => {
  const stats = await adminService.getDashboardStats();
  res.json({ data: stats });
};

export default {
  getAllUsers,
  getDashboardStats,
  getUserById,
  updateUserRole,
};