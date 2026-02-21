import express from "express";
import { protect, admin } from "../middleware/authMiddleware.js";
import {
  getAllUsers,
  getAllOrders,
  getAdminStats,
} from "../controllers/adminController.js";

const router = express.Router();

// ✅ All routes are admin-only and protected
router.use(protect);
router.use(admin);

// Existing routes
router.get("/users", getAllUsers);
router.get("/orders", getAllOrders);
router.get("/stats", getAdminStats);

// Test route
router.get("/test", (req, res) => {
  res.json({ message: "Admin route is working!" });
});

export default router;


