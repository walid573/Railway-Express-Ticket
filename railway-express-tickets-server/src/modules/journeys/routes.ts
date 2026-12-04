import { Router } from "express";
import journeysController from "./journeys.controller";
import { authMiddleware, requireRole, requireOwnership } from "../../shared/middleware/auth";
import { UserRole } from "../../shared/types";

const router = Router();

// Public routes - no authentication required
router.get("/", journeysController.getAllJourneys);
router.get("/active", journeysController.getActiveJourneys);
router.get("/search", journeysController.searchJourneys);
router.get("/:id", journeysController.getJourneyById);

// Protected routes - require authentication and operator/admin role
const operatorOrAdmin = authMiddleware();
const requireOperatorOrAdmin = requireRole(UserRole.OPERATOR, UserRole.ADMIN);

// Create journey - operators and admins can create
router.post("/", operatorOrAdmin, requireOperatorOrAdmin, journeysController.createJourney);

// Update journey - operators can only update their own, admins can update any
router.patch("/:id", operatorOrAdmin, requireOperatorOrAdmin, requireOwnership(), journeysController.updateJourney);

// Delete journey - operators can only delete their own, admins can delete any
router.delete("/:id", operatorOrAdmin, requireOperatorOrAdmin, requireOwnership(), journeysController.deleteJourney);

export default router;