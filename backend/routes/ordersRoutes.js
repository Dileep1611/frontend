const express = require("express");
const router = express.Router();

const {
  placeOrder,
  getOrders,
  getSellerOrders,
  updateOrderStatus,
  cancelOrder,
  deleteOrder,
  getAllOrders
} = require("../controllers/ordersController");

router.post("/place", placeOrder);
router.get("/admin/all", getAllOrders);
router.get("/:email", getOrders);
router.get("/seller/:email", getSellerOrders);
router.put("/status/:id", updateOrderStatus);
router.put("/cancel/:id", cancelOrder);
router.delete("/:id", deleteOrder);

module.exports = router;