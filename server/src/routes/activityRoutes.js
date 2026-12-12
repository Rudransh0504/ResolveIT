
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getIncidentActivity } from "../controllers/activityController.js";

const router = express.Router();

router.get("/:incidentId", protect, getIncidentActivity);

export default router;
