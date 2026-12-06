
import { db } from "@/config/db";
import { ObjectId } from "mongodb";

export type PaymentStatus =
  | "REQUIRES_PAYMENT"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELED";

export interface Payment {
  _id: ObjectId;

  bookingId: ObjectId;

  providerPaymentId?: string;

  amountMinor: number;

  currency: string;

  status: PaymentStatus;

  createdAt: Date;
  updatedAt: Date;
}

// Data required when creating a payment
export interface CreatePaymentData {
  bookingId: ObjectId;
  providerPaymentId?: string;
  amountMinor: number;
  currency: string;
  status?: PaymentStatus;
}

// Data allowed when updating a payment
export interface UpdatePaymentData {
  providerPaymentId?: string;
  status?: PaymentStatus;
}

export const paymentCollection = db.collection<Payment>('payments');
