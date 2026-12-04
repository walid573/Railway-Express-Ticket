import { db } from "@/config/db";
import { ObjectId } from "mongodb";

// Matches docs/06-database-design.md §3.2 "journeys" collection
export interface Journey {
  _id: ObjectId;
  code: string;
  travelDate: string; // YYYY-MM-DD
  origin: string;
  destination: string;
  departureAt: Date;
  arrivalAt: Date;
  fareMinor: number;
  currency: string;
  seatCapacity: number;
  active: boolean;
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateJourneyData {
  code: string;
  travelDate: string;
  origin: string;
  destination: string;
  departureAt: Date;
  arrivalAt: Date;
  fareMinor: number;
  currency: string;
  seatCapacity: number;
  createdBy: ObjectId;
  active?: boolean;
}

export interface UpdateJourneyData {
  code?: string;
  travelDate?: string;
  origin?: string;
  destination?: string;
  departureAt?: Date;
  arrivalAt?: Date;
  fareMinor?: number;
  currency?: string;
  seatCapacity?: number;
  active?: boolean;
}

export const journeyCollection = db.collection<Journey>("journeys");