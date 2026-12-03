import { db } from '@/config/db';
import type { ObjectId } from 'mongodb';

// Matches docs/06-database-design.md §3.2 "journeys" collection
export interface Train {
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

export const trainCollection = db.collection<Train>('journeys');
