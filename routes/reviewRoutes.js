import express from "express";
import { addProductReview } from "../controllers/productController.js";
import { markItemReviewed } from "../controllers/orderController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Add product review
router.post("/products/review", protect, addProductReview);

// Mark order item reviewed
router.put("/orders/:id/markReviewed", protect, markItemReviewed);

export default router;
