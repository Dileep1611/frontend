const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const nodemailer = require("nodemailer");

const otpStore = {};


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});



const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = "customer"
  } = req.body;

    const existing = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users(name,email,password,role)
       VALUES($1,$2,$3,$4)`,
      [name, email, hashedPassword, role]
      );

    res.json({
      success: true,
      message: "Registered Successfully"
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "User Not Found"
      });
    }

const user = result.rows[0];

if (user.status === "Suspended") {
  return res.status(400).json({
    success: false,
    message: "Your account has been suspended. Please contact the administrator."
  });
}

let role = "customer";

if (user.email === "admin@admin.com") {
  role = "admin";
}
else if (user.email.endsWith("@seller.com")) {
  role = "seller";
}

await pool.query(
  "UPDATE users SET role = $1 WHERE email = $2",
  [role, user.email]
);

const valid = await bcrypt.compare(
  password,
  user.password
);
if (!valid) {
  return res.status(400).json({
    success: false,
    message: "Invalid Password"
  });
}

const token = jwt.sign(
  { id: user.id },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);

res.json({
  success: true,
  token,
  name: user.name,
  role
});
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};
const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Email not registered"
      });
    }

    const otp = Math.floor(
      1000 + Math.random() * 9000
    ).toString();

    otpStore[email] = otp;
    console.log("Sending OTP to:", email);
    console.log("Using Gmail:", process.env.EMAIL_USER);

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset OTP",
      html: `
        <h2>Password Reset Verification</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP is valid for a short time.</p>
      `
    });

    res.json({
      success: true,
      message: "OTP sent successfully"
    });

  } catch (err) {
  console.log("SEND OTP ERROR:");
  console.log(err);

  res.status(500).json({
    success: false,
    message: err.message
  });
}
};
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (otpStore[email] === otp) {
      return res.json({
        success: true,
        message: "OTP verified successfully"
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid OTP"
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};
const resetPassword = async (req, res) => {
  try {
    const { email, password } = req.body;

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    await pool.query(
      "UPDATE users SET password = $1 WHERE email = $2",
      [hashedPassword, email]
    );

    delete otpStore[email];

    res.json({
      success: true,
      message: "Password updated successfully"
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};
const getProfile = async (req, res) => {
  try {
    const { email } = req.params;

    const result = await pool.query(
      "SELECT id, name, email, role FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json(result.rows[0]);

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { email, name } = req.body;

    await pool.query(
      "UPDATE users SET name = $1 WHERE email = $2",
      [name, email]
    );

    res.json({
      success: true,
      message: "Profile updated successfully"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

const getAllAccounts = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, role, created_at AS \"joinedDate\", status FROM users ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.log("GET ALL ACCOUNTS ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const updateAccountStatus = async (req, res) => {
  try {
    const { email, status } = req.body;
    await pool.query(
      "UPDATE users SET status = $1 WHERE email = $2",
      [status, email]
    );
    res.json({
      success: true,
      message: `Account status updated to ${status}`
    });
  } catch (err) {
    console.log("UPDATE ACCOUNT STATUS ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM users WHERE id = $1", [id]);
    res.json({
      success: true,
      message: "Account deleted successfully"
    });
  } catch (err) {
    console.log("DELETE ACCOUNT ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

module.exports = {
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
};