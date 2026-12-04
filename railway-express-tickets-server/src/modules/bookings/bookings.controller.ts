import type { Request, Response } from "express";
import bookingsService from "./bookings.service";

const getAllBookings = async (req: Request, res: Response) => {
  const bookings = await bookingsService.getAllBookings();
  res.json({ data: bookings });
};

const getBookingById = async (req: Request, res: Response) => {
  const booking = await bookingsService.getBookingById(String(req.params.id));
  if (!booking) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Booking not found" } });
    return;
  }
  res.json({ data: booking });
};

const getMyBookings = async (req: Request, res: Response) => {
  // Assuming user ID is attached by auth middleware
  const userId = (req as any).user?.id;
  if (!userId) {
    res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required" } });
    return;
  }
  const bookings = await bookingsService.getBookingsByUserId(String(userId));
  res.json({ data: bookings });
};

export default {
  getAllBookings,
  getBookingById,
  getMyBookings,
};