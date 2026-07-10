const express = require("express");
const router = express.Router();

const {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getProductById,
  approveProduct,
  rejectProduct
} = require("../controllers/productController");

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", addProduct);
router.put("/approve/:id", approveProduct);
router.put("/reject/:id", rejectProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

module.exports = router;