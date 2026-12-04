import { seatCollection, type Seat, type AvailabilitySummary } from "./availability.model";
import { ObjectId } from "mongodb";

const getAvailabilityForJourney = async (journeyId: string): Promise<AvailabilitySummary> => {
  const oid = new ObjectId(journeyId);
  
  const [totalSeats, availableSeats, heldSeats, confirmedSeats] = await Promise.all([
    seatCollection.countDocuments({ journeyId: oid }),
    seatCollection.countDocuments({ journeyId: oid, status: "AVAILABLE" }),
    seatCollection.countDocuments({ journeyId: oid, status: "HELD" }),
    seatCollection.countDocuments({ journeyId: oid, status: "CONFIRMED" }),
  ]);

  return {
    journeyId: oid,
    totalSeats,
    availableSeats,
    heldSeats,
    confirmedSeats,
  };
};

const getSeatsForJourney = async (journeyId: string): Promise<Seat[]> => {
  const cursor = seatCollection.find({ journeyId: new ObjectId(journeyId) }).sort({ seatNumber: 1 });
  return cursor.toArray();
};

const getSeatByNumber = async (journeyId: string, seatNumber: number): Promise<Seat | null> => {
  return seatCollection.findOne({ journeyId: new ObjectId(journeyId), seatNumber });
};

const findAndHoldAvailableSeat = async (journeyId: string, bookingId: ObjectId, holdExpiresAt: Date): Promise<Seat | null> => {
  const oid = new ObjectId(journeyId);

  const seat = await seatCollection.findOneAndUpdate(
    {
      journeyId: oid,
      status: "AVAILABLE",
    },
    {
      $set: {
        status: "HELD",
        heldByBookingId: bookingId,
        holdExpiresAt,
        updatedAt: new Date(),
      },
      $inc: { version: 1 },
    } as any,
    { returnDocument: "after", sort: { seatNumber: 1 } }
  );

  return seat;
};

const confirmSeat = async (
  journeyId: string,
  seatNumber: number,
  bookingId: ObjectId,
  expectedVersion: number
): Promise<Seat | null> => {
  const seat = await seatCollection.findOneAndUpdate(
    {
      journeyId: new ObjectId(journeyId),
      seatNumber,
      status: "HELD",
      heldByBookingId: bookingId,
      version: expectedVersion,
    },
    {
      $set: {
        status: "CONFIRMED",
        version: expectedVersion + 1,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );

  return seat;
};

const releaseSeat = async (
  journeyId: string,
  seatNumber: number,
  bookingId: ObjectId,
  expectedVersion: number
): Promise<Seat | null> => {
  const seat = await seatCollection.findOneAndUpdate(
    {
      journeyId: new ObjectId(journeyId),
      seatNumber,
      status: "HELD",
      heldByBookingId: bookingId,
      version: expectedVersion,
    },
    {
      $set: {
        status: "AVAILABLE",
        heldByBookingId: undefined,
        holdExpiresAt: undefined,
        version: expectedVersion + 1,
        updatedAt: new Date(),
      },
      $unset: {
        heldByBookingId: "",
        holdExpiresAt: "",
      },
    },
    { returnDocument: "after" }
  );

  return seat;
};

export default {
  getAvailabilityForJourney,
  getSeatsForJourney,
  getSeatByNumber,
  findAndHoldAvailableSeat,
  confirmSeat,
  releaseSeat,
};