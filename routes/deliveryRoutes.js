import express from "express";
import Delivery from "../models/Delivery.js";

const router = express.Router();

// GET ACTIVE DELIVERY FEE
router.get("/", async (req, res) => {
  try {
    const delivery = await Delivery.findOne({ isActive: true });
    if (!delivery) return res.json({ fee: 0 });
    res.json({ fee: delivery.fee });
  } catch (err) {
    res.status(500).json({ message: err.message, fee: 0 });
  }
});

export default router;
