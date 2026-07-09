const UserModel = require("../models/User");
const fs        = require("fs");
const path      = require("path");


const getProfile = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id).select("-password -otp -otpExp");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const updateName = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: "Name is required" });

    const user = await UserModel.findByIdAndUpdate(
      req.user.id,
      { name: name.trim() },
      { new: true }
    ).select("-password -otp -otpExp");

    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "Name updated", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const updateImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No image uploaded" });


    const existing = await UserModel.findById(req.user.id);
    if (existing?.Image && existing.Image.startsWith("/image/profile/")) {
      const oldPath = path.join(__dirname, "../public", existing.Image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const imagePath = `/image/profile/${req.file.filename}`;
    const user = await UserModel.findByIdAndUpdate(
      req.user.id,
      { Image: imagePath },
      { new: true }
    ).select("-password -otp -otpExp");

    res.status(200).json({ message: "Image updated", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getProfile, updateName, updateImage };
