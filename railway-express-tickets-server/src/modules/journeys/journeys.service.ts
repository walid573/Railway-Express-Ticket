import { journeyCollection, type Journey, type CreateJourneyData, type UpdateJourneyData } from "./journeys.model";
import { ObjectId } from "mongodb";

const getAllJourneys = async (): Promise<Journey[]> => {
  const cursor = journeyCollection.find({}).sort({ departureAt: 1 });
  return cursor.toArray();
};

const getActiveJourneys = async (): Promise<Journey[]> => {
  const cursor = journeyCollection.find({ active: true }).sort({ departureAt: 1 });
  return cursor.toArray();
};

const getJourneyById = async (id: string): Promise<Journey | null> => {
  return journeyCollection.findOne({ _id: new ObjectId(id) });
};

const searchJourneys = async (
  origin: string,
  destination: string,
  travelDate: string
): Promise<Journey[]> => {
  const cursor = journeyCollection
    .find({
      origin: { $regex: new RegExp(`^${origin}$`, "i") },
      destination: { $regex: new RegExp(`^${destination}$`, "i") },
      travelDate,
      active: true,
    })
    .sort({ departureAt: 1 });
  return cursor.toArray();
};

const getJourneysByCreator = async (createdBy: string): Promise<Journey[]> => {
  const cursor = journeyCollection.find({ createdBy: new ObjectId(createdBy) }).sort({ createdAt: -1 });
  return cursor.toArray();
};

const createJourney = async (data: CreateJourneyData): Promise<Journey> => {
  const now = new Date();
  const journey: Journey = {
    _id: new ObjectId(),
    code: data.code,
    travelDate: data.travelDate,
    origin: data.origin,
    destination: data.destination,
    departureAt: data.departureAt,
    arrivalAt: data.arrivalAt,
    fareMinor: data.fareMinor,
    currency: data.currency,
    seatCapacity: data.seatCapacity,
    active: data.active ?? true,
    createdBy: data.createdBy,
    createdAt: now,
    updatedAt: now,
  };
  await journeyCollection.insertOne(journey);
  return journey;
};

const updateJourney = async (id: string, data: UpdateJourneyData): Promise<Journey | null> => {
  const result = await journeyCollection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...data, updatedAt: new Date() } },
    { returnDocument: "after" }
  );
  return result;
};

const deleteJourney = async (id: string): Promise<boolean> => {
  const result = await journeyCollection.deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount === 1;
};

export default {
  getAllJourneys,
  getActiveJourneys,
  getJourneyById,
  searchJourneys,
  getJourneysByCreator,
  createJourney,
  updateJourney,
  deleteJourney,
};