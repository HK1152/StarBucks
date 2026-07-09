const express   = require("express");
const connectDB = require("./config/db");
const cors      = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const userRoutes  = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.use(cors({
  origin: (origin, callback) => callback(null, origin || "*"),
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use("/image", express.static("public/image"));

connectDB();

app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

app.use("/", (req, res) => res.send("API is running"));

app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`);
});
