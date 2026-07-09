const productModel = require("../models/Product");
const UserModel = require("../models/User");
const OrderModel = require("../models/Order");
const { sendOrderMail } = require("../utils/mail");

const getproduct = async (req, res) => {
  try {
    const products = await productModel.find();
    res.status(200).json({ message: "Products retrieved successfully", products });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


const getBestsellers = async (req, res) => {
  try {

    const agg = await OrderModel.aggregate([
      { $unwind: "$items" },
      { $group: { _id: "$items.productId", totalQty: { $sum: "$items.qty" } } },
      { $match: { totalQty: { $gt: 1 } } },
      { $sort: { totalQty: -1 } },
      { $limit: 8 },
    ]);

    let products = [];
    if (agg.length > 0) {
      const ids = agg.map(a => a._id);
      const found = await productModel.find({ _id: { $in: ids } });

      products = ids
        .map(id => found.find(p => p._id.toString() === id.toString()))
        .filter(Boolean);
    }


    if (products.length === 0) {
      const all = await productModel.find({ available: true });

      for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [all[i], all[j]] = [all[j], all[i]];
      }
      products = all.slice(0, 8);
    }

    res.status(200).json({ products, isFallback: agg.length === 0 });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


const getUserHistory = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id).populate("history");
    if (!user) return res.status(404).json({ message: "User not found" });

    const products = user.history.filter(Boolean);
    res.status(200).json({
      message: "User history retrieved",
      products,
      hasHistory: products.length > 0,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


const getCart = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id).populate("cartProduct.productId");
    if (!user) return res.status(404).json({ message: "User not found" });
    const cart = user.cartProduct
      .filter(item => item.productId)
      .map(item => ({
        _id: item._id,
        product: item.productId,
        quantity: item.quantity,
      }));
    res.status(200).json({ message: "Cart retrieved", cart });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


const addToCard = async (req, res) => {
  try {
    const pid = req.params.productId;
    const quantity = parseInt(req.query.quantity || req.body.quantity || 1);
    const product = await productModel.findById(pid);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const user = await UserModel.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const existing = user.cartProduct.find(i => i.productId.toString() === pid);
    if (existing) {
      existing.quantity += quantity;
    } else {
      user.cartProduct.push({ productId: pid, quantity });
    }
    await user.save();
    res.status(200).json({ message: "Product added to cart", cart: user.cartProduct });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const user = await UserModel.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const item = user.cartProduct.id(itemId);
    if (!item) return res.status(404).json({ message: "Cart item not found" });

    if (quantity <= 0) {
      user.cartProduct.pull({ _id: itemId });
    } else {
      item.quantity = quantity;
    }
    await user.save();
    res.status(200).json({ message: "Cart updated" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const user = await UserModel.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.cartProduct.pull({ _id: itemId });
    await user.save();
    res.status(200).json({ message: "Item removed" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


const placeOrder = async (req, res) => {
  try {
    const user = await UserModel.findById(req.user.id).populate("cartProduct.productId");
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.cartProduct.length) return res.status(400).json({ message: "Cart is empty" });

    const orderType = req.body.orderType || "dine-in";
    const deliveryAddress = req.body.deliveryAddress || null;


    if (orderType === "delivery") {
      if (!deliveryAddress?.address || !deliveryAddress?.city || !deliveryAddress?.pincode) {
        return res.status(400).json({ message: "Delivery address is required" });
      }
    }


    const prefix = orderType === "delivery" ? "DEL" : "SB";
    const orderToken = `${prefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    const validItems = user.cartProduct.filter(i => i.productId);
    const subtotal = +validItems.reduce((s, i) => s + i.productId.price * i.quantity, 0).toFixed(2);
    const tax = +(subtotal * 0.05).toFixed(2);
    const total = +(subtotal + tax).toFixed(2);

    const date = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit", month: "long", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true,
    });


    sendOrderMail(user.email, {
      userName: user.name,
      token: orderToken,
      items: validItems.map(i => ({
        name: i.productId.name,
        qty: i.quantity,
        total: (i.productId.price * i.quantity).toFixed(2),
      })),
      subtotal: subtotal.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2),
      date,
    }).catch(() => { });


    const existingIds = new Set(user.history.map(id => id.toString()));
    for (const item of validItems) {
      const pid = item.productId._id.toString();
      if (!existingIds.has(pid)) {
        user.history.push(item.productId._id);
        existingIds.add(pid);
      }
    }


    if (orderType === "delivery" && deliveryAddress) {
      user.address = deliveryAddress;
    }


    await OrderModel.create({
      user: user._id,
      userName: user.name,
      userEmail: user.email,
      token: orderToken,
      orderType,
      deliveryAddress: orderType === "delivery" ? deliveryAddress : undefined,
      items: validItems.map(i => ({
        productId: i.productId._id,
        name: i.productId.name,
        qty: i.quantity,
        price: i.productId.price,
      })),
      subtotal, tax, total,
      status: "pending",
    });

    user.cartProduct = [];
    await user.save();

    res.status(200).json({
      message: "Order placed successfully",
      token: orderToken,
      orderType,
      total,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { getproduct, getBestsellers, getUserHistory, getCart, addToCard, updateCartItem, removeCartItem, placeOrder };
