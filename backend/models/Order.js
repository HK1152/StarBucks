const mongoose = require("mongoose");

const orderSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: { type: String },
    userEmail: { type: String },


    token: { type: String, required: true },


    orderType: {
      type:    String,
      enum:    ["dine-in", "delivery"],
      default: "dine-in",
    },


    deliveryAddress: {
      name:    { type: String },
      phone:   { type: String },
      address: { type: String },
      city:    { type: String },
      pincode: { type: String },
    },

    subtotal: { type: Number },
    tax: { type: Number },
    total: { type: Number },


    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: { type: String },
        qty: { type: Number },
        price: { type: Number },
      },
    ],
    status: {
      type: String,
      enum: ["pending", "preparing", "ready", "completed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
