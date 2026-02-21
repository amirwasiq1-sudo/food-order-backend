import express from "express";
import { getUserProfile, uploadProfileImage } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = express.Router();

// ---------- MULTER CONFIG ----------
const storage = multer.diskStorage({
  destination(req, file, cb) {
    // ✅ Use absolute path to public/images
    const uploadPath = path.resolve("./backend/public/images");

    // ✅ Create folder if missing
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
      console.log("Created folder:", uploadPath);
    }

    cb(null, uploadPath);
  },
  filename(req, file, cb) {
    const filename = `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, filename);
  },
});

const upload = multer({ storage });

// ---------- ROUTES ----------
router.get("/me", protect, getUserProfile);
router.post("/uploadProfile", protect, upload.single("profile"), uploadProfileImage);

export default router;
