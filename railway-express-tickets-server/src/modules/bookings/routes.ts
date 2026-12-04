import { Router } from "express";
import bookingsController from "./bookings.controller";

const router = Router();

router.get("/", bookingsController.getAllBookings);
router.get("/my", bookingsController.getMyBookings);
router.get("/:id", bookingsController.getBookingById);

export default router;