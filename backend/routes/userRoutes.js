const router = require("express").Router();
const {
  getproduct,
  getBestsellers,
  getUserHistory,
  getCart,
  addToCard,
  updateCartItem,
  removeCartItem,
  placeOrder,
} = require("../controllers/orderController");

const { sendOtp, verifyOtp, logout } = require("../controllers/authController");
const { getProfile, updateName, updateImage } = require("../controllers/userController");
const { getAllUsers, deleteUser }             = require("../controllers/productController");

const auth      = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminMiddleware");
const upload    = require("../middleware/multer");


router.get("/products",    getproduct);
router.get("/bestsellers", getBestsellers);


router.post("/send-otp",   sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/logout",     logout);


router.get("/my-history",               auth, getUserHistory);
router.get("/cart",                     auth, getCart);
router.post("/add-to-cart/:productId",  auth, addToCard);
router.put("/cart/:itemId",             auth, updateCartItem);
router.delete("/cart/:itemId",          auth, removeCartItem);
router.post("/place-order",             auth, placeOrder);
router.get("/profile",                  auth, getProfile);
router.put("/profile/name",             auth, updateName);
router.put("/profile/image",            auth, upload.single("image"), updateImage);


router.get("/",     auth, adminAuth, getAllUsers);
router.delete("/:id", auth, adminAuth, deleteUser);

module.exports = router;
