const mongoose = require("mongoose");

const AdminSchema = mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  Image: {
    type: String,
  },

  Request: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },
  ],

  otp: {
    type: Number,
  },
  otpExp: {
    type: Date,
  },
  verified: {
    type: Boolean,
    default: false,
  },
});
module.exports = mongoose.model("Admin", AdminSchema);
