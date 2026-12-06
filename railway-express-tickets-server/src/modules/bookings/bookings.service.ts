import { bookingCollection, type Booking, type CreateBookingData, type UpdateBookingData, type BookingStatus } from "./bookings.model";
import { ObjectId } from "mongodb";
import type { PaymentStatus } from "../payments/payment.model";

const getAllBookings = async (): Promise<Booking[]> => {
  const cursor = bookingCollection.find({});
  return cursor.toArray();
};

const getBookingById = async (id: string): Promise<Booking | null> => {
  return bookingCollection.findOne({ _id: new ObjectId(id) });
};

const getBookingsByUserId = async (userId: string): Promise<Booking[]> => {
  const cursor = bookingCollection.find({ userId: new ObjectId(userId) }).sort({ createdAt: -1 });
  return cursor.toArray();
};

const getBookingsByJourneyId = async (journeyId: string): Promise<Booking[]> => {
  const cursor = bookingCollection.find({ journeyId: new ObjectId(journeyId) }).sort({ createdAt: -1 });
  return cursor.toArray();
};

const getActiveBookingForSeat = async (journeyId: string, seatNumber: number): Promise<Booking | null> => {
  return bookingCollection.findOne({
    journeyId: new ObjectId(journeyId),
    seatNumber,
    status: { $in: ["RESERVED", "PAYMENT_FAILED", "CONFIRMED"] },
    expiresAt: { $gt: new Date() },
  });
};

const deleteBooking = async (id: string): Promise<boolean> => {
  const result = await bookingCollection.deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount === 1;
};

const createBooking = async (data: CreateBookingData): Promise<Booking> => {
  const now = new Date();
  const booking: Booking = {
    _id: new ObjectId(),
    userId: data.userId,
    journeyId: data.journeyId,
    seatNumber: data.seatNumber,
    passengerName: data.passengerName,
    passengerEmail: data.passengerEmail,
    status: "RESERVED",
    paymentStatus: data.paymentStatus ?? "REQUIRES_PAYMENT",
    amountMinor: data.amountMinor,
    currency: data.currency,
    reservedAt: data.reservedAt,
    expiresAt: data.expiresAt,
    version: 0,
    createdAt: now,
    updatedAt: now,
  };
  await bookingCollection.insertOne(booking);
  return booking;
};

const updateBookingStatus = async (
  id: string,
  newStatus: BookingStatus,
  expectedVersion: number,
  confirmedAt?: Date
): Promise<Booking | null> => {
  const updateData: Partial<Booking> = {
    status: newStatus,
    version: expectedVersion + 1,
    updatedAt: new Date(),
  };

  if (newStatus === "CONFIRMED" && confirmedAt) {
    updateData.confirmedAt = confirmedAt;
  }

  const result = await bookingCollection.findOneAndUpdate(
    { _id: new ObjectId(id), version: expectedVersion },
    { $set: updateData },
    { returnDocument: "after" }
  );

  return result;
};

const findExpiredReservations = async (): Promise<Booking[]> => {
  const now = new Date();
  const cursor = bookingCollection.find({
    status: { $in: ["RESERVED", "PAYMENT_FAILED"] },
    expiresAt: { $lte: now },
  });
  return cursor.toArray();
};

const updatePaymentStatus = async (id: string, paymentStatus: PaymentStatus): Promise<Booking | null> => {
  return bookingCollection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { paymentStatus, updatedAt: new Date() }, $inc: { version: 1 } },
    { returnDocument: "after" }
  );
};

export default {
  getAllBookings,
  getBookingById,
  getBookingsByUserId,
  getBookingsByJourneyId,
  getActiveBookingForSeat,
  createBooking,
  updatePaymentStatus,
  deleteBooking,
  updateBookingStatus,
  findExpiredReservations,
};