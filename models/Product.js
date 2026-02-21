import mongoose from "mongoose";

// ---------------- REVIEW SCHEMA ----------------
const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String },
  },
  { timestamps: true }
);

// ---------------- OPTION ITEM ----------------
const optionItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String }, // optional (drink image etc.)
  },
  { _id: false }
);

// ---------------- OPTION GROUP ----------------
const optionGroupSchema = new mongoose.Schema(
  {
    title: { type: String }, // e.g. "Choose Size"
    required: { type: Boolean, default: false },
    type: {
      type: String,
      enum: ["single", "multiple"], // radio / checkbox
      default: "single",
    },
    options: [optionItemSchema],
  },
  { _id: false }
);

// ---------------- PRODUCT SCHEMA ----------------
const productSchema = new mongoose.Schema(
  {
    // Basic Info
    name: { type: String, required: true },
    image: { type: String, required: true },
    description: { type: String },
    category: { type: String },

    // Pricing
    basePrice: { type: Number, required: true },
    hasDiscount: { type: Boolean, default: false },
    discountPrice: { type: Number },

    // Variable Product
    isVariable: { type: Boolean, default: false },
    optionGroups: [optionGroupSchema],

    // Special Instructions
    showInstructions: { type: Boolean, default: false },

    // Stock & Status
    countInStock: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },

    // Reviews
    reviews: [reviewSchema],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
