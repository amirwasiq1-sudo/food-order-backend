// backend/server.js
// 🔥 MUST BE FIRST
import "./config/env.js";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// ---------------- ENV CONFIG (🔥 IMPORTANT) ----------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 👇 FORCE dotenv to read backend/.env
dotenv.config({ path: path.join(__dirname, ".env") });

// 🔍 DEBUG (remove later)
console.log("STRIPE_SECRET_KEY:", process.env.STRIPE_SECRET_KEY);

// ----------------------------------------------------------

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import createPaymentIntentRoute from "./routes/create-payment-intent.js";
import orderPayRoutes from "./routes/order-pay.js";

// DB
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Static files
app.use("/images", express.static(path.join(__dirname, "public/images")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/delivery-fee", deliveryRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/create-payment-intent", createPaymentIntentRoute);
app.use("/api/orders", orderPayRoutes);

app.get("/", (req, res) => {
  res.send("Server is running!");
});

// ---------------- SOCKET.IO ----------------
import { createServer } from "http";
import { Server } from "socket.io";

// create HTTP server from Express app
const httpServer = createServer(app);

// ⚡ Socket.IO setup
const io = new Server(httpServer, {
  cors: { origin: "*" }, // adjust your frontend URL in production
});

// Make io accessible in routes
app.set("io", io);

// Listen for client connections
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// ---------------- PATCH ORDER ROUTE TO EMIT ----------------
// This assumes you create orders in orderRoutes or orderPayRoutes
// Example: in your POST /api/orders route, add:
// const io = req.app.get("io");
// io.emit("newOrder", newOrder);

const PORT = process.env.PORT || 5001;
httpServer.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);

export { io };
