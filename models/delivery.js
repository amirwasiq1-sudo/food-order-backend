// backend/models/Delivery.js
import mongoose from "mongoose";

// ✅ This is the correct Delivery model
const deliverySchema = new mongoose.Schema({
  fee: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
});

const Delivery = mongoose.model("Delivery", deliverySchema);

export default Delivery;
