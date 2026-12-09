import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import bookingsService from "./bookings.service";
import paymentsService from "../payments/payment.service";
import journeysService from "../journeys/journeys.service";
import type { Booking } from "./bookings.model";

const HOLD_MINUTES = Number(process.env.HOLD_MINUTES ?? 15);

/** Expose a stable public id while keeping the stored MongoDB document intact. */
const serializeBooking = (booking: Booking) => ({
  id: booking._id.toString(),
  userId: booking.userId.toString(),
  journeyId: booking.journeyId.toString(),
  seatNumber: booking.seatNumber,
  passengerName: booking.passengerName,
  passengerEmail: booking.passengerEmail,
  status: booking.status,
  paymentStatus: booking.paymentStatus ?? "REQUIRES_PAYMENT",
  amountMinor: booking.amountMinor,
  currency: booking.currency,
  reservedAt: booking.reservedAt,
  expiresAt: booking.expiresAt,
  confirmedAt: booking.confirmedAt ?? null,
  version: booking.version,
  createdAt: booking.createdAt,
  updatedAt: booking.updatedAt,
});

const isAdmin = (req: Request): boolean => String(req.user?.role).toLowerCase() === "admin";

const getAllBookings = async (_req: Request, res: Response) => {
  const bookings = await bookingsService.getAllBookings();
  res.json({ data: bookings.map(serializeBooking) });
};

const getBookingById = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!ObjectId.isValid(id)) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid booking id" } });
    return;
  }

  const booking = await bookingsService.getBookingById(id);
  if (!booking) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Booking not found" } });
    return;
  }

  if (!isAdmin(req) && booking.userId.toString() !== req.user?.id) {
    res.status(403).json({ error: { code: "FORBIDDEN", message: "You can only view your own bookings" } });
    return;
  }

  res.json({ data: serializeBooking(booking) });
};

const getMyBookings = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required" } });
    return;
  }
  const bookings = await bookingsService.getBookingsByUserId(userId);
  const payments = await paymentsService.getPaymentsByBookingIds(bookings.map((booking) => booking._id));
  const tranByBookingId = new Map<string, string>();
  for (const payment of payments) {
    if (payment.providerPaymentId) {
      tranByBookingId.set(payment.bookingId.toString(), payment.providerPaymentId);
    }
  }

  // One checkout creates one booking per seat; the shared transaction id lets
  // the client show them as a single booking with multiple passengers.
  res.json({
    data: bookings.map((booking) => ({
      ...serializeBooking(booking),
      tranId: tranByBookingId.get(booking._id.toString()) ?? null,
    })),
  });
};

const getBookingsByJourneyId = async (req: Request, res: Response) => {
  const journeyId = String(req.params.journeyId);
  if (!ObjectId.isValid(journeyId)) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid journey id" } });
    return;
  }
  const bookings = await bookingsService.getBookingsByJourneyId(journeyId);
  res.json({ data: bookings.map(serializeBooking) });
};

/**
 * Create a reservation for a single passenger / single seat.
 * Fare and currency are always derived from the journey, never from the client.
 */
const createBooking = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required" } });
    return;
  }

  const { journeyId, seatNumber, passengerName, passengerEmail } = req.body as {
    journeyId: string;
    seatNumber: number;
    passengerName: string;
    passengerEmail: string;
  };

  if (!ObjectId.isValid(journeyId)) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid journey id" } });
    return;
  }

  const journey = await journeysService.getJourneyById(journeyId);
  if (!journey) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Journey not found" } });
    return;
  }
  if (!journey.active) {
    res.status(409).json({ error: { code: "JOURNEY_INACTIVE", message: "This journey is not available for booking" } });
    return;
  }
  if (seatNumber < 1 || seatNumber > journey.seatCapacity) {
    res.status(409).json({
      error: {
        code: "SEAT_UNAVAILABLE",
        message: `Seat number must be between 1 and ${journey.seatCapacity}`,
      },
    });
    return;
  }

  const seatTaken = await bookingsService.getActiveBookingForSeat(journeyId, seatNumber);
  if (seatTaken) {
    res.status(409).json({ error: { code: "SEAT_ALREADY_BOOKED", message: "That seat is already reserved" } });
    return;
  }

  const reservedAt = new Date();
  const expiresAt = new Date(reservedAt.getTime() + HOLD_MINUTES * 60 * 1000);
  const booking = await bookingsService.createBooking({
    userId: new ObjectId(userId),
    journeyId: new ObjectId(journeyId),
    seatNumber,
    passengerName: passengerName.trim(),
    passengerEmail: passengerEmail.trim().toLowerCase(),
    amountMinor: journey.fareMinor,
    currency: journey.currency,
    reservedAt,
    expiresAt,
  });

  res.status(201).json({ data: serializeBooking(booking) });
};

const cancelBooking = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!ObjectId.isValid(id)) {
    res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid booking id" } });
    return;
  }

  const booking = await bookingsService.getBookingById(id);
  if (!booking) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Booking not found" } });
    return;
  }
  if (!isAdmin(req) && booking.userId.toString() !== req.user?.id) {
    res.status(403).json({ error: { code: "FORBIDDEN", message: "You can only cancel your own bookings" } });
    return;
  }
  if (booking.status === "CONFIRMED") {
    res.status(409).json({ error: { code: "BOOKING_CONFIRMED", message: "A confirmed booking cannot be cancelled" } });
    return;
  }

  await bookingsService.deleteBooking(id);
  res.status(204).end();
};

export default {
  getAllBookings,
  getBookingById,
  getMyBookings,
  getBookingsByJourneyId,
  createBooking,
  cancelBooking,
};
