import express from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  markDelivered,
  getOrderById,
  markShipped,
  attachUserToOldOrders,
} from "../controllers/orderController.js";

import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create order
router.post("/", protect, createOrder); // Socket.IO handled inside createOrder

// Get logged-in user orders
router.get("/myorders", protect, getMyOrders);

// Track order by ID (PUBLIC)
router.get("/:id", getOrderById);

// Admin: get all orders
router.get("/", protect, admin, getAllOrders);

// Admin: mark delivered
router.put("/:id/deliver", protect, admin, markDelivered);

// Admin: mark shipped
router.put("/:id/ship", protect, admin, markShipped);

// Migration route for old orders
router.put("/migrate-old-orders", protect, attachUserToOldOrders);

export default router;

