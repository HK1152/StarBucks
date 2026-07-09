const AdminModel = require("../models/Admin");
const jwt = require("jsonwebtoken");
const { sendOtpMail } = require("../utils/mail");

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();


const adminSendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    let admin = await AdminModel.findOne({ email });
    if (!admin) return res.status(404).json({ message: "Admin not found. Contact super-admin." });

    const otp = generateOTP();
    const otpExp = new Date(Date.now() + 10 * 60 * 1000);
    admin.otp = otp;
    admin.otpExp = otpExp;
    await admin.save();

    await sendOtpMail(email, otp, false);
    res.status(200).json({ message: "OTP sent to admin email" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const adminVerifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: "Email and OTP required" });

    const admin = await AdminModel.findOne({ email });
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    if (!admin.otp) return res.status(400).json({ message: "OTP not generated" });
    if (admin.otpExp < new Date()) return res.status(400).json({ message: "OTP expired" });
    if (admin.otp.toString() !== otp.toString()) return res.status(400).json({ message: "Invalid OTP" });

    admin.verified = true;
    admin.otp = undefined;
    admin.otpExp = undefined;
    await admin.save();

    const token = jwt.sign(
      { adminId: admin._id, isAdmin: true },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.cookie("adminToken", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Admin login successful",
      admin: { _id: admin._id, name: admin.name, email: admin.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const adminLogout = (req, res) => {
  res.clearCookie("adminToken", { httpOnly: true, sameSite: "lax" });
  res.status(200).json({ message: "Admin logged out" });
};


const adminMe = async (req, res) => {
  try {
    const admin = await AdminModel.findById(req.adminId).select("-otp -otpExp");
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    res.status(200).json({ admin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { adminSendOtp, adminVerifyOtp, adminLogout, adminMe };
