import { Router } from "express";
import authRouter from "@/modules/auth/routes";
import { paymentRouter } from "@/modules/payments/payment.routes";
import { trainRouter } from "@/modules/train/train.routes";
import adminRouter from "@/modules/admin/routes";
import availabilityRouter from "@/modules/availability/routes";
import bookingsRouter from "@/modules/bookings/routes";
import journeysRouter from "@/modules/journeys/routes";
import seatsRouter from "@/modules/seats/routes";
import internalRouter from "@/modules/internal/routes";
import { chatRoutes } from "@/modules/chat/chat.routes";

const router = Router();

router.use("/auth", authRouter);
router.use("/trains", trainRouter);
router.use("/payments", paymentRouter);
router.use("/admin", adminRouter);
router.use("/availability", availabilityRouter);
router.use("/bookings", bookingsRouter);
router.use("/journeys", journeysRouter);
router.use("/seats", seatsRouter);
router.use("/internal", internalRouter);
router.use("/chat", chatRoutes);

export default router;