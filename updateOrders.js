import mongoose from "mongoose";
import dotenv from "dotenv";
import Order from "./models/Order.js";

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const updateOrders = async () => {
  try {
    const orders = await Order.find();

    for (const order of orders) {
      let updated = false;

      order.orderItems = order.orderItems.map((item) => {
        if (!item.variations) {
          item.variations = {}; // Add empty object if missing
          updated = true;
        }
        return item;
      });

      if (updated) {
        await order.save();
        console.log(`Updated order ${order._id} with variations field`);
      }
    }

    console.log("All orders updated!");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

connectDB().then(updateOrders);
