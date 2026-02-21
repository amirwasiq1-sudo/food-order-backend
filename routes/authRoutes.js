import express from "express";
import {
  signup,
  login,
  forgotPassword,
  resetPassword,
  verifyEmail
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Existing routes (UNCHANGED)
router.post("/signup", signup);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/verify-email/:token", verifyEmail);

// ✅ NEW ROUTE (THIS FIXES EVERYTHING)
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

export default router;
