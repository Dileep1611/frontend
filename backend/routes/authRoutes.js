const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  sendOtp,
  verifyOtp,
  resetPassword,
  getProfile,
  updateProfile,
  getAllAccounts,
  updateAccountStatus,
  deleteAccount
} = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/reset-password", resetPassword);

router.get("/profile/:email", getProfile);
router.put("/profile/update", updateProfile);

router.get("/users", getAllAccounts);
router.put("/users/status", updateAccountStatus);
router.delete("/users/:id", deleteAccount);

module.exports = router;