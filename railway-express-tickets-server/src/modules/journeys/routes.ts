import { Router } from "express";
import journeysController from "./journeys.controller";

const router = Router();

router.get("/", journeysController.getAllJourneys);
router.get("/active", journeysController.getActiveJourneys);
router.get("/search", journeysController.searchJourneys);
router.get("/:id", journeysController.getJourneyById);
router.post("/", journeysController.createJourney);
router.patch("/:id", journeysController.updateJourney);

export default router;