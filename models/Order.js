import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: { type: String, required: true },
    userPhone: { type: String, required: true },

    orderItems: [
      {
        name: { type: String, required: true },
        qty: { type: Number, required: true },
        image: { type: String },
        price: { type: Number, required: true },
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        variations: { type: Object, default: {} },
        reviewGiven: { type: Boolean, default: false },
      },
    ],

    shippingAddress: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true },
    },

    paymentMethod: { type: String, default: "Cash On Delivery" },
    itemsPrice: { type: Number, required: true },
    taxPrice: { type: Number, default: 0 },
    shippingPrice: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true },

    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date, default: null },

    // Stripe integration fields
    stripeSessionId: { type: String, default: "" },       // Stripe Checkout session ID
    stripePaymentIntentId: { type: String, default: "" }, // Stripe PaymentIntent ID

    isShipped: { type: Boolean, default: false },
    shippedAt: { type: Date, default: null },

    isDelivered: { type: Boolean, default: false },
    deliveredAt: { type: Date, default: null },

    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
