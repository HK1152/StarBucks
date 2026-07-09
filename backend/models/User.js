const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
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
  cartProduct: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
      quantity: {
        type: Number,
        default: 1,
      },
    },
  ],

  history: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },
  ],
  
  address: {
    name: { type: String },
    phone: { type: String },
    address: { type: String },
    city: { type: String },
    pincode: { type: String },
  },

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
module.exports = mongoose.model("User", userSchema);
