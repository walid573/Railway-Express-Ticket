import { Router } from "express";
import bookingsController from "./bookings.controller";
import { authMiddleware } from "@/shared/middleware/auth";
import { validate } from "@/shared/middleware/validation";
import { createBookingSchema } from "@/shared/validation/schemas";

const router = Router();

router.use(authMiddleware());

router.post("/", validate(createBookingSchema), bookingsController.createBooking);
router.get("/", bookingsController.getAllBookings);
router.get("/my", bookingsController.getMyBookings);
router.get("/journey/:journeyId", bookingsController.getBookingsByJourneyId);
router.get("/:id", bookingsController.getBookingById);
router.delete("/:id", bookingsController.cancelBooking);

export default router;
