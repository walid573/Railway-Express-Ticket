import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import journeysService from "./journeys.service";

const getAllJourneys = async (req: Request, res: Response) => {
  const journeys = await journeysService.getAllJourneys();
  res.json({ data: journeys });
};

const getActiveJourneys = async (req: Request, res: Response) => {
  const journeys = await journeysService.getActiveJourneys();
  res.json({ data: journeys });
};

const getJourneyById = async (req: Request, res: Response) => {
  const journey = await journeysService.getJourneyById(String(req.params.id));
  if (!journey) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Journey not found" } });
    return;
  }
  res.json({ data: journey });
};

const searchJourneys = async (req: Request, res: Response) => {
  const { origin, destination, date } = req.query;
  if (!origin || !destination || !date) {
    res.status(400).json({ error: { code: "BAD_REQUEST", message: "origin, destination, and date are required" } });
    return;
  }
  const journeys = await journeysService.searchJourneys(
    origin as string,
    destination as string,
    date as string
  );
  res.json({ data: journeys });
};

const createJourney = async (req: Request, res: Response) => {
  // Assuming user ID is attached by auth middleware
  const userId = (req as any).user?.id;
  if (!userId) {
    res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required" } });
    return;
  }

  const { code, travelDate, origin, destination, departureAt, arrivalAt, fareMinor, currency, seatCapacity, active } = req.body;

  const journey = await journeysService.createJourney({
    code,
    travelDate,
    origin,
    destination,
    departureAt: new Date(departureAt),
    arrivalAt: new Date(arrivalAt),
    fareMinor,
    currency,
    seatCapacity,
    createdBy: new ObjectId(userId),
    active,
  });

  res.status(201).json({ data: journey });
};

const updateJourney = async (req: Request, res: Response) => {
  const { code, travelDate, origin, destination, departureAt, arrivalAt, fareMinor, currency, seatCapacity, active } = req.body;

  const updateData: any = {};
  if (code !== undefined) updateData.code = code;
  if (travelDate !== undefined) updateData.travelDate = travelDate;
  if (origin !== undefined) updateData.origin = origin;
  if (destination !== undefined) updateData.destination = destination;
  if (departureAt !== undefined) updateData.departureAt = new Date(departureAt);
  if (arrivalAt !== undefined) updateData.arrivalAt = new Date(arrivalAt);
  if (fareMinor !== undefined) updateData.fareMinor = fareMinor;
  if (currency !== undefined) updateData.currency = currency;
  if (seatCapacity !== undefined) updateData.seatCapacity = seatCapacity;
  if (active !== undefined) updateData.active = active;

  const journey = await journeysService.updateJourney(String(req.params.id), updateData);
  if (!journey) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Journey not found" } });
    return;
  }
  res.json({ data: journey });
};

const deleteJourney = async (req: Request, res: Response) => {
  const deleted = await journeysService.deleteJourney(String(req.params.id));
  if (!deleted) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: "Journey not found" } });
    return;
  }
  res.status(204).send();
};

export default {
  getAllJourneys,
  getActiveJourneys,
  getJourneyById,
  searchJourneys,
  createJourney,
  updateJourney,
  deleteJourney,
};