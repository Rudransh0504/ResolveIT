
import express from "express";
import { body, validationResult } from "express-validator";
import { registerUser, loginUser } from "../controllers/authcontroller.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Validate registration input
const validateRegistration = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required"),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),

  body("department")
    .optional()
    .trim(),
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

router.post(
  "/register",
  validateRegistration,
  checkValidation,
  registerUser
);
const validateLogin = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required"),
];

router.post(
  "/login",
  validateLogin,
  checkValidation,
  loginUser
);
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated user details",
    user: req.user,
  });
});
// Accessible only to admins
router.get("/admin-test", protect, authorize("admin"), (req, res) => {
  res.json({
    success: true,
    message: "Admin access granted",
  });
});

// Accessible to all authenticated users
router.get(
  "/authenticated-test",
  protect,
  authorize("admin", "engineer", "reporter"),
  (req, res) => {
    res.json({
      success: true,
      message: "Access granted",
      role: req.user.role,
    });
  }
);

export default router;