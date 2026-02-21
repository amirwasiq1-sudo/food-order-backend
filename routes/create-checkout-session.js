// backend/routes/create-checkout-session.js
import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";

import Order from "../models/Order.js"; // Make sure the path is correct

dotenv.config();
const router = express.Router();

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

router.post("/", async (req, res) => {
  try {
    const { orderItems, shippingAddress, itemsPrice, shippingPrice, totalPrice, paymentMethod, customer, notes } = req.body;

    // 1️⃣ Create a Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: orderItems.map((item) => ({
        price_data: {
          currency: "pkr", // change if needed
          product_data: {
            name: item.name,
          },
          unit_amount: item.price * 100, // Stripe expects amount in cents/paisa
        },
        quantity: item.qty,
      })),
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL}/order-success/{CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/checkout`,
      metadata: {
        customer_name: customer.name,
        customer_phone: customer.phone,
        shipping_address: JSON.stringify(shippingAddress),
        notes: notes || "",
      },
    });

    // 2️⃣ Save order in MongoDB with Stripe session ID
    const newOrder = await Order.create({
      orderItems,
      shippingAddress,
      itemsPrice,
      shippingPrice,
      totalPrice,
      paymentMethod,
      customer,
      notes,
      stripeSessionId: session.id,
      isPaid: false,
    });

    res.json({ sessionId: session.id, orderId: newOrder._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Stripe Checkout session creation failed", error: err.message });
  }
});

export default router;
