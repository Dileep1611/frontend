const express = require("express");
const router = express.Router();

const {
  addAddress,
  getAddresses
} = require("../controllers/addressController");

router.post("/add", addAddress);
router.get("/:email", getAddresses);

module.exports = router;