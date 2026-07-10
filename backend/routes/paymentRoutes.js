const express = require("express");
const router = express.Router();

const {
  addPayment,
  getPayments
} = require("../controllers/paymentController");

router.post("/add", addPayment);
router.get("/:email", getPayments);

module.exports = router;