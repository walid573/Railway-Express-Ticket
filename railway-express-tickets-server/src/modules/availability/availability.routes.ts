import { Router } from "express";
import availabilityController from "./availability.controller";

export const availabilityRouter = Router();

availabilityRouter.get("/journey/:journeyId", availabilityController.getAvailability);
availabilityRouter.get("/journey/:journeyId/seats", availabilityController.getSeats);