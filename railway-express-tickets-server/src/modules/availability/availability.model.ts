import { db } from "@/config/db";
import { ObjectId } from "mongodb";

// Matches docs/06-database-design.md §3.3 "seats" collection
export type SeatStatus = "AVAILABLE" | "HELD" | "CONFIRMED";

export interface Seat {
  _id: ObjectId;
  journeyId: ObjectId;
  seatNumber: number;
  status: SeatStatus;
  heldByBookingId?: ObjectId;
  holdExpiresAt?: Date;
  version: number;
  updatedAt: Date;
}

export interface AvailabilitySummary {
  journeyId: ObjectId;
  totalSeats: number;
  availableSeats: number;
  heldSeats: number;
  confirmedSeats: number;
}

export const seatCollection = db.collection<Seat>("seats");