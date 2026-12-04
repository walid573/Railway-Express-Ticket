import type { Request, Response } from "express";
import availabilityService from "./availability.service";

const getAvailability = async (req: Request, res: Response) => {
  const { journeyId } = req.params;
  const availability = await availabilityService.getAvailabilityForJourney(String(journeyId));
  res.json({ data: availability });
};

const getSeats = async (req: Request, res: Response) => {
  const { journeyId } = req.params;
  const seats = await availabilityService.getSeatsForJourney(String(journeyId));
  res.json({ data: seats });
};

export default {
  getAvailability,
  getSeats,
};