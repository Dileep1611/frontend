const pool = require("../db");

const addPayment = async (req, res) => {
  try {

    const {
      user_email,
      payment_type,
      payment_value
    } = req.body;

    await pool.query(
      `INSERT INTO payments
      (user_email, payment_type, payment_value)
      VALUES ($1,$2,$3)`,
      [
        user_email,
        payment_type,
        payment_value
      ]
    );

    res.json({
      success: true,
      message: "Payment Method Saved"
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false
    });
  }
};

const getPayments = async (req, res) => {
  try {

    const { email } = req.params;

    const result = await pool.query(
      "SELECT * FROM payments WHERE user_email = $1",
      [email]
    );

    res.json(result.rows);

  } catch (err) {
    console.log(err);
  }
};

module.exports = {
  addPayment,
  getPayments
};