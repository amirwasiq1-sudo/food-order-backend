// backend/routes/order-pay.js
import express from "express";
import Order from "../models/Order.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.put("/:id/pay", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this order" });
    }

    order.isPaid = true;
    order.paidAt = Date.now();

    if (req.body.stripePaymentIntentId) {
      order.stripePaymentIntentId = req.body.stripePaymentIntentId;
    }

    await order.save();

    // ---------------- SOCKET.IO EMIT ----------------
    const io = req.app.get("io");
    if (io) {
      io.emit("newOrder", order); // broadcast paid order to admin clients
    }

    res.json({ message: "Order paid successfully", order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while updating order" });
  }
});

export default router;
