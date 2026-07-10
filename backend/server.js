const express = require("express");
const cors = require("cors");
const pool = require("./db");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const ordersRoutes = require("./routes/ordersRoutes");
const addressRoutes =
require("./routes/addressRoutes");
const paymentRoutes =
require("./routes/paymentRoutes");
const app = express();
const reviewRoutes =
require("./routes/reviewRoutes");
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/reviews", reviewRoutes);

app.get("/", (req, res) => {
  res.send("Backend Running");
});

pool.query("SELECT NOW()", (err, result) => {
  if (err) {
    console.log("Database Connection Failed");
    console.log(err);
  } else {
    console.log("Database Connected Successfully");
    console.log(result.rows[0]);
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});