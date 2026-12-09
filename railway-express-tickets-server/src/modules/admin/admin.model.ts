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

export interface AdminDashboardStats {
  journeys: { total: number; active: number; inactive: number };
  bookings: {
    total: number;
    byStatus: Record<string, number>;
    byPaymentStatus: Record<string, number>;
  };
  payments: {
    succeeded: {
      count: number;
      byCurrency: { currency: string; amountMinor: number }[];
    };
  };
}

export const userCollection = db.collection<User>("users");