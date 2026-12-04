import { Router } from "express";
import availabilityController from "./availability.controller";

const router = Router();

router.get("/journey/:journeyId", availabilityController.getAvailability);
router.get("/journey/:journeyId/seats", availabilityController.getSeats);

export default router;