import { Router } from "express";
import bookingsController from "./bookings.controller";

export const bookingsRouter = Router();

bookingsRouter.get("/", bookingsController.getAllBookings);
bookingsRouter.get("/my", bookingsController.getMyBookings);
bookingsRouter.get("/:id", bookingsController.getBookingById);