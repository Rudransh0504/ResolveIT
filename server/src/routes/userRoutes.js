
import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import {
  getUsers,
  getEngineers,
} from "../controllers/userController.js";

const router = express.Router();

// Get all registered users (Admin only)
router.get("/", protect, authorize("admin"), getUsers);

// Get all active engineers (Admin only)
router.get(
  "/engineers",
  protect,
  authorize("admin"),
  getEngineers
);

export default router;
