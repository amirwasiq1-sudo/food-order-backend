import Order from "../models/Order.js";
import Delivery from "../models/Delivery.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

// ---------------- CREATE ORDER ----------------
export const createOrder = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, customer, notes } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: "No order items" });
    }

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const itemsPrice = orderItems.reduce(
      (sum, item) => sum + (item.price || 0) * (item.qty || 1),
      0
    );

    let shippingFee = 0;
    if (paymentMethod === "cod") {
      const delivery = await Delivery.findOne({ isActive: true });
      shippingFee = delivery ? delivery.fee : 0;
    }

    const totalPrice = itemsPrice + shippingFee;

    const order = await Order.create({
      user: req.user._id,
      userName: customer?.name || req.user.name || "Unknown",
      userPhone: customer?.phone || "Unknown",
      orderItems,
      shippingAddress,
      itemsPrice,
      taxPrice: 0,
      shippingPrice: shippingFee,
      totalPrice,
      paymentMethod,
      notes,
      isNew: true, // ✅ All new orders are flagged
    });

    // ---------------- SOCKET.IO: SEND TO ALL ADMIN CLIENTS ----------------
    const io = req.app.get("io");
    if (io) {
      io.emit("newOrder", order); // broadcasts new order to all connected clients
    }

    return res.status(201).json({
      message: "Order placed successfully",
      orderId: order._id,
    });

  } catch (err) {
    console.error("Create order error:", err.message);
    if (!res.headersSent) {
      return res.status(500).json({ message: err.message });
    }
  }
};

// ---------------- GET MY ORDERS ----------------
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("orderItems.product", "name image reviews");

    return res.json(orders);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

// ---------------- GET ALL ORDERS (ADMIN) ----------------
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.json(orders);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ---------------- GET ORDER BY ID ----------------
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("orderItems.product", "name image price");

    if (!order) return res.status(404).json({ message: "Order not found" });
    return res.json(order);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ---------------- MARK ORDER DELIVERED ----------------
export const markDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.isDelivered = true;
    order.deliveredAt = Date.now();
    await order.save();

    const io = req.app.get("io");
    if (io) io.emit("orderUpdated", order);

    return res.json({ message: "Order marked as delivered" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ---------------- MARK ORDER SHIPPED ----------------
export const markShipped = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.isShipped = true;
    order.shippedAt = Date.now();
    await order.save();

    const io = req.app.get("io");
    if (io) io.emit("orderUpdated", order);

    return res.json({ message: "Order marked as shipped" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// ---------------- ATTACH USER TO OLD ORDERS ----------------
export const attachUserToOldOrders = async (req, res) => {
  try {
    if (!req.user.isAdmin) return res.status(403).json({ message: "Admin access denied" });

    const emailToFix = req.body.email;
    const user = await User.findOne({ email: emailToFix });
    if (!user) return res.status(404).json({ message: "User not found" });

    const orders = await Order.updateMany(
      { user: { $exists: false } },
      { $set: { user: user._id } }
    );

    return res.json({
      message: "Old orders updated",
      matchedOrders: orders.matchedCount,
      modifiedOrders: orders.modifiedCount,
      userId: user._id,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
