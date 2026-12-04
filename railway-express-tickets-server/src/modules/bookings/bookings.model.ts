import { db } from "@/config/db";
import { ObjectId } from "mongodb";

// Matches docs/06-database-design.md §3.4 "bookings" collection
export type BookingStatus = "RESERVED" | "PAYMENT_FAILED" | "CONFIRMED" | "EXPIRED";

export interface Booking {
  _id: ObjectId;
  userId: ObjectId;
  journeyId: ObjectId;
  seatNumber: number;
  passengerName: string;
  passengerEmail: string;
  status: BookingStatus;
  amountMinor: number;
  currency: string;
  reservedAt: Date;
  expiresAt: Date;
  confirmedAt?: Date;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBookingData {
  userId: ObjectId;
  journeyId: ObjectId;
  seatNumber: number;
  passengerName: string;
  passengerEmail: string;
  amountMinor: number;
  currency: string;
  reservedAt: Date;
  expiresAt: Date;
}

export interface UpdateBookingData {
  status?: BookingStatus;
  confirmedAt?: Date;
  version?: number;
}

export const bookingCollection = db.collection<Booking>("bookings");