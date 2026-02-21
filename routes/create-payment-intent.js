// routes/create-payment-intent.js
import express from "express";
import Stripe from "stripe";
import Order from "../models/Order.js";
import { protect } from "../middleware/authMiddleware.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const { orderItems, itemsPrice, shippingPrice, totalPrice, customer, shippingAddress, notes } = req.body;

    // Validate required fields
    if (
      !orderItems || !Array.isArray(orderItems) || orderItems.length === 0 ||
      !customer?.name || !customer?.phone ||
      !shippingAddress?.address || !shippingAddress?.city ||
      !shippingAddress?.postalCode || !shippingAddress?.country
    ) {
      return res.status(400).json({ message: "Missing order data" });
    }

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalPrice * 100), // convert to cents
      currency: "usd",
      automatic_payment_methods: { enabled: true },
    });

    // Create Order in DB
    const order = await Order.create({
      user: req.user._id,
      userName: customer.name,
      userPhone: customer.phone,
      orderItems,
      shippingAddress,
      notes: notes || "",
      itemsPrice,
      shippingPrice,
      totalPrice,
      paymentMethod: "Card",
      stripePaymentIntentId: paymentIntent.id,
      isPaid: false,
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      orderId: order._id,
    });
  } catch (err) {
    console.error("Stripe Error:", err);
    res.status(500).json({ message: err.message });
  }
});

export default router;
