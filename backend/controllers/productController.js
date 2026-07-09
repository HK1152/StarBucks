const productModel = require("../models/Product");
const OrderModel   = require("../models/Order");
const fs           = require("fs");
const path         = require("path");
const { sendStatusMail } = require("../utils/mail");


const getAllProducts = async (req, res) => {
  try {
    const products = await productModel.find().sort({ createdAt: -1 });
    res.status(200).json({ message: "Products retrieved", products });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const productId = async (req, res) => {
  try {
    const product = await productModel.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ message: "Product found", product });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const addProduct = async (req, res) => {
  try {
    const { name, description, price, kcal, size, category, item, addOn, available } = req.body;


    const itemArr = Array.isArray(item)
      ? item
      : (item ? item.split(",").map(s => s.trim()).filter(Boolean) : []);

    const addOnArr = Array.isArray(addOn)
      ? addOn
      : (addOn ? addOn.split(",").map(s => s.trim()).filter(Boolean) : []);

    const imagePath = req.file
      ? `/image/product/${req.file.filename}`
      : null;

    const product = await productModel.create({
      name, description,
      price:     Number(price),
      kcal:      Number(kcal),
      size,      category,
      item:      itemArr,
      addOn:     addOnArr,
      available: available !== undefined ? available : true,
      Image:     imagePath,
    });

    res.status(201).json({ message: "Product added successfully", product });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, kcal, size, category, item, addOn, available } = req.body;

    const existing = await productModel.findById(id);
    if (!existing) return res.status(404).json({ message: "Product not found" });


    if (req.file && existing.Image) {
      const oldPath = path.join(__dirname, "../public", existing.Image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const itemArr = item
      ? (Array.isArray(item) ? item : item.split(",").map(s => s.trim()).filter(Boolean))
      : existing.item;

    const addOnArr = addOn
      ? (Array.isArray(addOn) ? addOn : addOn.split(",").map(s => s.trim()).filter(Boolean))
      : existing.addOn;

    const updates = {
      ...(name        && { name }),
      ...(description && { description }),
      ...(price       && { price: Number(price) }),
      ...(kcal        && { kcal:  Number(kcal)  }),
      ...(size        && { size }),
      ...(category    && { category }),
      item:      itemArr,
      addOn:     addOnArr,
      ...(available !== undefined && { available: available === "true" || available === true }),
      ...(req.file && { Image: `/image/product/${req.file.filename}` }),
    };

    const product = await productModel.findByIdAndUpdate(id, updates, { new: true });
    res.status(200).json({ message: "Product updated successfully", product });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const deleteProduct = async (req, res) => {
  try {
    const product = await productModel.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });


    if (product.Image) {
      const imgPath = path.join(__dirname, "../public", product.Image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const getAllOrders = async (req, res) => {
  try {
    const orders = await OrderModel.find()
      .sort({ createdAt: -1 })
      .populate("items.productId", "name Image price");
    res.status(200).json({ message: "Orders retrieved", orders });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const getMyOrders = async (req, res) => {
  try {
    const orders = await OrderModel.find({ user: req.user.id })
      .sort({ createdAt: -1 });
    res.status(200).json({ message: "Your orders retrieved", orders });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const getAllUsers = async (req, res) => {
  try {
    const UserModel = require("../models/User");
    const users = await UserModel.find()
      .select("-otp -otpExp -cartProduct")
      .sort({ createdAt: -1 });
    res.status(200).json({ message: "Users retrieved", users });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const deleteUser = async (req, res) => {
  try {
    const UserModel = require("../models/User");
    const user = await UserModel.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const updateOrderStatus = async (req, res) => {
  try {
    const { id }     = req.params;
    const { status } = req.body;

    const order = await OrderModel.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: "Order not found" });


    sendStatusMail(order.userEmail, {
      userName: order.userName,
      token:    order.token,
      status,
      items:    order.items.map(i => ({
        name:  i.name,
        qty:   i.qty,
        price: i.price,
      })),
      total: order.total,
    }).catch(() => {});

    res.status(200).json({ message: "Order status updated", order });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};


const productSellApproval = async (req, res) => {
  try {
    const product = await productModel.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    product.available = !product.available;
    await product.save();
    res.status(200).json({ message: "Availability toggled", product });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  getAllProducts, productId,
  addProduct, updateProduct, deleteProduct,
  getAllOrders, getMyOrders,
  getAllUsers, deleteUser,
  updateOrderStatus,
  productSellApproval,
};
