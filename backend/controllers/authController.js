const UserModel     = require("../models/User");
const jwt           = require("jsonwebtoken");
const { sendOtpMail } = require("../utils/mail");

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();


const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const otp    = generateOTP();
    const otpExp = new Date(Date.now() + 10 * 60 * 1000);

    let user        = await UserModel.findOne({ email });
    const isNewUser = !user || !user.verified;



    if (!user) {
      user = new UserModel({ name: "User", email, otp, otpExp, verified: false });
    } else {
      user.otp    = otp;
      user.otpExp = otpExp;
    }
    await user.save();
    await sendOtpMail(email, otp, isNewUser);

    res.status(200).json({ message: "OTP sent successfully", isNewUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }

};


const verifyOtp = async (req, res) => {
  try {
    const { email, otp, name } = req.body;
    if (!email || !otp) return res.status(400).json({ message: "Email and OTP are required" });

    const user = await UserModel.findOne({ email });


    if (!user)                                          return res.status(404).json({ message: "User not found" });
    if (!user.otp)                                      return res.status(400).json({ message: "OTP not generated. Please request again." });
    if (user.otpExp < new Date())                       return res.status(400).json({ message: "OTP expired. Please request again." });
    if (user.otp.toString() !== otp.toString())         return res.status(400).json({ message: "Invalid OTP" });




    const wasNew  = !user.verified;
    user.verified = true;
    user.otp      = undefined;
    user.otpExp   = undefined;




    if (wasNew && (!name || !name.trim())) {
      return res.status(400).json({ message: "Name is required for new users" });
    }
    if (name && name.trim()) user.name = name.trim();
    await user.save();

    const token = jwt.sign(
      { id: user._id, isAdmin: user.isAdmin || false },

      
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );



    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });




    res.status(200).json({
      message: "Login successful",
      user: { _id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};




const logout = (req, res) => {
  res.clearCookie("token");



  res.status(200).json({ message: "Logout successful" });
};

module.exports = { sendOtp, verifyOtp, logout };
