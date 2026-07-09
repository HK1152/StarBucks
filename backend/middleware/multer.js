const multer = require("multer");
const path   = require("path");
const fs     = require("fs");


["./public/image/profile", "./public/image/product"].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {

    const isProduct = req.baseUrl?.includes("admin") || req.path?.includes("product");
    cb(null, isProduct ? "./public/image/product" : "./public/image/profile");
  },
  filename: function (req, file, cb) {
    const ext    = path.extname(file.originalname);
    const prefix = req.baseUrl?.includes("admin") ? "product" : "profile";
    cb(null, `${prefix}_${Date.now()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
  allowed.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error("Only images allowed"), false);
};

module.exports = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
