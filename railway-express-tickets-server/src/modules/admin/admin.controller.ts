import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import adminService from "./admin.service";

const getAllUsers = async (req: Request, res: Response) => {
  const users = await adminService.getAllUsers();
  res.json({ users, total: users.length, page: 1, pageSize: 10 });
};

const getUserById = async (req: Request, res: Response) => {
  const user = await adminService.getUserById(String(req.params.id));
  if (!user) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
    return;
  }
  res.json({ user });
};

const updateUserRole = async (req: Request, res: Response) => {
  const { role } = req.body as { role: string };
  const user = await adminService.updateUserRole(String(req.params.id), role as "passenger" | "operator" | "admin");
  if (!user) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
    return;
  }
  res.json({ user });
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