

const jwt = require("jsonwebtoken");

const adminAuth = (req, res, next) => {
  try {
    const token = req.cookies?.adminToken;
    if (!token) {
      return res.status(401).json({ message: "Unauthorized - please login as admin" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded.isAdmin || !decoded.adminId) {
      return res.status(403).json({ message: "Forbidden - not an admin" });
    }

    req.adminId = decoded.adminId;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Unauthorized - invalid or expired admin session" });
  }
};

module.exports = adminAuth;
