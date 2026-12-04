import { db } from "@/config/db";
import { ObjectId } from "mongodb";

// Matches docs/06-database-design.md §3.1 "users" collection
export type UserRole = "passenger" | "operator" | "admin";

export interface User {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  id: string;
}

export interface CreateUserData {
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface UpdateUserData {
  role?: UserRole;
  passwordHash?: string;
}

export const userCollection = db.collection<User>("users");