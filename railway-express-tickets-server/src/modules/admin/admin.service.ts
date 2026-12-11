import { userCollection, type User, type UserRole, type CreateUserData, type UpdateUserData, type AdminDashboardStats } from "./admin.model";
import { ObjectId, type Filter } from "mongodb";
import { journeyCollection } from "../journeys/journeys.model";
import { bookingCollection } from "../bookings/bookings.model";
import { paymentCollection } from "../payments/payment.model";

type UserData = Omit<User, "_id"> & { id: string };

// Better Auth stores user ids as hex strings while seeded records use ObjectIds.
// Match both shapes so admin lookups work for either kind of account.
const userIdFilter = (id: string): Filter<User> =>
  ({
    _id: { $in: ObjectId.isValid(id) ? [id, new ObjectId(id)] : [id] },
  }) as Filter<User>;

const getAllUsers = async (): Promise<UserData[]> => {
  const cursor = userCollection.find({});
  const users = await cursor.toArray();
  return users.map((user) => ({
    ...user,
    id: user._id.toString(),
  }));
};

const getUserById = async (id: string): Promise<UserData | null> => {
  const user = await userCollection.findOne(userIdFilter(id));
  if (!user) return null;
  return { ...user, id: user._id.toString() };
};

const getUserByEmail = async (email: string): Promise<User | null> => {
  return userCollection.findOne({ email: email.toLowerCase() });
};

const updateUserRole = async (id: string, role: UserRole): Promise<UserData | null> => {
  const result = await userCollection.findOneAndUpdate(
    userIdFilter(id),
    { $set: { role, updatedAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!result) return null;
  return { ...result, id: result._id.toString() };
};

const createUser = async (data: CreateUserData): Promise<User> => {
  const now = new Date();
  const user: User = {
    _id: new ObjectId(),
    email: data.email.toLowerCase(),
    passwordHash: data.passwordHash,
    role: data.role,
    createdAt: now,
    updatedAt: now,
    id: "",
  };
  await userCollection.insertOne(user);
  return { ...user, id: user._id.toString() };
};

const getDashboardStats = async (): Promise<AdminDashboardStats> => {
  const [journeyGroups, bookingGroups, paymentGroups] = await Promise.all([
    journeyCollection.aggregate<{ _id: boolean; count: number }>([
      { $group: { _id: "$active", count: { $sum: 1 } } },
    ]).toArray(),
    bookingCollection.aggregate<{ _id: { status: string; paymentStatus?: string }; count: number }>([
      { $group: { _id: { status: "$status", paymentStatus: "$paymentStatus" }, count: { $sum: 1 } } },
    ]).toArray(),
    paymentCollection.aggregate<{ _id: string; count: number; amountMinor: number }>([
      { $match: { status: "SUCCEEDED" } },
      { $group: { _id: "$currency", count: { $sum: 1 }, amountMinor: { $sum: "$amountMinor" } } },
    ]).toArray(),
  ]);

  const active = journeyGroups.find((g) => g._id === true)?.count ?? 0;
  const inactive = journeyGroups.find((g) => g._id === false)?.count ?? 0;

  const byStatus: Record<string, number> = {};
  const byPaymentStatus: Record<string, number> = {};
  let totalBookings = 0;
  for (const group of bookingGroups) {
    totalBookings += group.count;
    const status = group._id.status;
    const paymentStatus = group._id.paymentStatus ?? "REQUIRES_PAYMENT";
    byStatus[status] = (byStatus[status] ?? 0) + group.count;
    byPaymentStatus[paymentStatus] = (byPaymentStatus[paymentStatus] ?? 0) + group.count;
  }

  return {
    journeys: { total: active + inactive, active, inactive },
    bookings: { total: totalBookings, byStatus, byPaymentStatus },
    payments: {
      succeeded: {
        count: paymentGroups.reduce((sum, g) => sum + g.count, 0),
        byCurrency: paymentGroups.map((g) => ({ currency: g._id, amountMinor: g.amountMinor })),
      },
    },
  };
};

export default {
  getAllUsers,
  getDashboardStats,
  getUserById,
  getUserByEmail,
  updateUserRole,
  createUser,
};