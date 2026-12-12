
import express from "express";
import { body, validationResult } from "express-validator";
import { protect } from "../middleware/authMiddleware.js";
import {
  addComment,
  getComments,
} from "../controllers/commentController.js";

const router = express.Router();

const validateComment = [
  body("message")
    .trim()
    .notEmpty()
    .withMessage("Comment cannot be empty")
    .isLength({ max: 2000 })
    .withMessage("Comment cannot exceed 2000 characters"),
];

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

// Add a comment
router.post(
  "/:incidentId",
  protect,
  validateComment,
  checkValidation,
  addComment
);

// Get comments for an incident
router.get("/:incidentId", protect, getComments);

export default router;
