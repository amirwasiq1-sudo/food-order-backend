import User from "../models/User.js";
import path from "path";
import fs from "fs";

// ================= GET USER PROFILE =================
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    console.error("Get user profile error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ================= UPLOAD PROFILE IMAGE =================
export const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Path inside backend/public/images
    const imagePath = `/images/${req.file.filename}`;
    const fullFilePath = path.resolve("./backend/public/images", req.file.filename);

    // ✅ Ensure file exists
    if (!fs.existsSync(fullFilePath)) {
      console.error("File not found after Multer upload:", fullFilePath);
      return res.status(500).json({ message: "File upload failed" });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.profileImage = imagePath;
    await user.save();

    // Return full URL for frontend
    const fullURL = `${process.env.API_URL}${imagePath}`;

    res.json({
      message: "Profile image uploaded successfully",
      url: fullURL,
    });
  } catch (err) {
    console.error("Upload profile error:", err);
    res.status(500).json({ message: err.message });
  }
};
