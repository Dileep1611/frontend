const pool = require("../db");

const addAddress = async (req, res) => {
  try {

    const {
      user_email,
      full_name,
      mobile,
      address_line,
      city,
      state,
      pincode
    } = req.body;

    await pool.query(
      `INSERT INTO addresses
      (
        user_email,
        full_name,
        mobile,
        address_line,
        city,
        state,
        pincode
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        user_email,
        full_name,
        mobile,
        address_line,
        city,
        state,
        pincode
      ]
    );

    res.json({
      success: true,
      message: "Address Saved"
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false
    });
  }
};

const getAddresses = async (req, res) => {
  try {

    const { email } = req.params;

    const result = await pool.query(
      "SELECT * FROM addresses WHERE user_email = $1 ORDER BY id DESC",
      [email]
    );

    res.json(result.rows);

  } catch (err) {
    console.log(err);
  }
};

module.exports = {
  addAddress,
  getAddresses
};