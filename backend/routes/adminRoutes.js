const router    = require("express").Router();
const upload    = require("../middleware/multer");
const adminAuth = require("../middleware/adminMiddleware");

const {
  getAllProducts,
  productId,
  addProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  updateOrderStatus,
  productSellApproval,
} = require("../controllers/productController");

const {
  adminSendOtp,
  adminVerifyOtp,
  adminLogout,
  adminMe,
} = require("../controllers/adminController");


router.post("/send-otp",   adminSendOtp);
router.post("/verify-otp", adminVerifyOtp);
router.post("/logout",     adminLogout);


router.get("/me", adminAuth, adminMe);


router.get("/products",              adminAuth, getAllProducts);
router.get("/product/:id",           adminAuth, productId);
router.post("/add-product",          adminAuth, upload.single("image"), addProduct);
router.put("/update-product/:id",    adminAuth, upload.single("image"), updateProduct);
router.delete("/delete-product/:id", adminAuth, deleteProduct);
router.put("/toggle-available/:id",  adminAuth, productSellApproval);


router.get("/orders",           adminAuth, getAllOrders);
router.put("/order-status/:id", adminAuth, updateOrderStatus);

module.exports = router;
