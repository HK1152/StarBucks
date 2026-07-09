const mongoose = require("mongoose");

const productSchema = mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },

  price: {
    type: Number,
    required: true,
  },
  kcal: {
    type: Number,
    required: true,
  },
  size: {
    type: String,

    required: true,
  },
  category: {
    type: String,

    required: true,
  },
  available: {
    type: Boolean,
    default: true,
  },
  addOn: {
    type: Array,
    required: false,
  },
  item: {
    type: Array,
    required: true,
  },
  Image: {
    type: String,
  },
});
module.exports = mongoose.model("Product", productSchema);
