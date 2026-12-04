import { userCollection, type User, type UserRole, type CreateUserData, type UpdateUserData } from "./admin.model";
import { ObjectId } from "mongodb";

type UserData = Omit<User, "_id"> & { id: string };

const getAllUsers = async (): Promise<UserData[]> => {
  const cursor = userCollection.find({});
  const users = await cursor.toArray();
  return users.map((user) => ({
    ...user,
    id: user._id.toString(),
  }));
};

const getUserById = async (id: string): Promise<UserData | null> => {
  const user = await userCollection.findOne({ _id: new ObjectId(id) });
  if (!user) return null;
  return { ...user, id: user._id.toString() };
};

const getUserByEmail = async (email: string): Promise<User | null> => {
  return userCollection.findOne({ email: email.toLowerCase() });
};

const updateUserRole = async (id: string, role: UserRole): Promise<UserData | null> => {
  const result = await userCollection.findOneAndUpdate(
    { _id: new ObjectId(id) },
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

export default {
  getAllUsers,
  getUserById,
  getUserByEmail,
  updateUserRole,
  createUser,
};