const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminMiddleware");

const { placeOrder } = require("../controllers/orderController");
const {
  getAllOrders,
  getMyOrders,
  updateOrderStatus,
} = require("../controllers/productController");

router.post("/", auth, placeOrder);
router.get("/", adminAuth, getAllOrders);
router.get("/my", auth, getMyOrders);
router.put("/:id", adminAuth, updateOrderStatus);

module.exports = router;
