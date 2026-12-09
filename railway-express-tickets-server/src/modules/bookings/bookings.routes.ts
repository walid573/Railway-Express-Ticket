import { Router } from "express";
import bookingsController from "./bookings.controller";
import { bookingCollection } from "./bookings.model";

export const bookingsRouter = Router();

bookingsRouter.get("/", bookingsController.getAllBookings);
bookingsRouter.get("/my", bookingsController.getMyBookings);
bookingsRouter.get('/agg', async (req, res) => {

    const piplines = [
        {
            $match: {
                status: "CONFIRMED"
            }
        }
       
    ];

    const result = await bookingCollection.aggregate(piplines).toArray();
    res.json(result);


})
bookingsRouter.get("/:id", bookingsController.getBookingById);