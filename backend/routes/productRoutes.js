const router = require("express").Router();
const upload = require("../middleware/multer");
const adminAuth = require("../middleware/adminMiddleware");

const { getproduct } = require("../controllers/orderController");
const {
  productId,
  addProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

router.get("/", getproduct);
router.get("/:id", productId);
router.post("/", adminAuth, upload.single("image"), addProduct);
router.put("/:id", adminAuth, upload.single("image"), updateProduct);
router.delete("/:id", adminAuth, deleteProduct);

module.exports = router;
