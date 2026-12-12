
import express from "express";
import { body, validationResult } from "express-validator";
import { protect } from "../middleware/authMiddleware.js";
import {
  createIncident,
  getIncidents,
  updateIncident,
  assignIncident,
} from "../controllers/incidentController.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Validate incident details

const validateIncident = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Incident title is required")
    .isLength({ max: 150 })
    .withMessage("Title cannot exceed 150 characters"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Incident description is required")
    .isLength({ max: 5000 })
    .withMessage("Description cannot exceed 5000 characters"),

  body("category")
    .optional()
    .isIn([
      "Infrastructure",
      "Network",
      "Application",
      "Database",
      "Security",
      "Other",
    ])
    .withMessage("Invalid incident category"),

  body("priority")
    .optional()
    .isIn(["Critical", "High", "Medium", "Low"])
    .withMessage("Invalid incident priority"),
];

const validateIncidentUpdate = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .isLength({ max: 150 })
    .withMessage("Title cannot exceed 150 characters"),

  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Description cannot be empty")
    .isLength({ max: 5000 })
    .withMessage("Description cannot exceed 5000 characters"),

  body("category")
    .optional()
    .isIn([
      "Infrastructure",
      "Network",
      "Application",
      "Database",
      "Security",
      "Other",
    ])
    .withMessage("Invalid incident category"),

  body("priority")
    .optional()
    .isIn(["Critical", "High", "Medium", "Low"])
    .withMessage("Invalid incident priority"),

  body("status")
    .optional()
    .isIn(["Open", "In Progress", "Resolved", "Closed"])
    .withMessage("Invalid incident status"),

  body("resolutionNotes")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 5000 })
    .withMessage("Resolution notes cannot exceed 5000 characters"),
];


// Handle validation errors
const checkValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }

  next();
};
router.get("/", protect, getIncidents);
// Update an existing incident
router.patch("/:id", protect, updateIncident);
// Assign an incident to an engineer (Admin only)

router.patch(
  "/:id/assign",
  protect,
  authorize("admin"),
  body("engineerId")
    .notEmpty()
    .withMessage("Engineer ID is required")
    .isMongoId()
    .withMessage("Invalid engineer ID"),
  checkValidation,
  assignIncident
);

// Create incident - authenticated users only
router.post(
  "/",
  protect,
  validateIncident,
  checkValidation,
  createIncident
);

export default router;
