const pool = require("../db");

const addToWishlist = async (req, res) => {
  try {
    const {
      user_email,
      product_id,
      product_name,
      product_price,
      product_image
    } = req.body;

    const numericPrice = Math.round(parseFloat(product_price)) || 0;
    const numericId = parseInt(product_id) || 0;

    await pool.query(
      `INSERT INTO wishlist
      (user_email, product_id, product_name, product_price, product_image)
      VALUES ($1,$2,$3,$4,$5)`,
      [
        user_email,
        numericId,
        product_name,
        numericPrice,
        product_image
      ]
    );

    res.json({
      success: true,
      message: "Added to wishlist"
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

const getWishlist = async (req, res) => {
  try {
    const { email } = req.params;

    const result = await pool.query(
      "SELECT * FROM wishlist WHERE user_email = $1",
      [email]
    );

    res.json(result.rows);

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false
    });
  }
};

const removeWishlist = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "DELETE FROM wishlist WHERE id = $1",
      [id]
    );

    res.json({
      success: true,
      message: "Removed"
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false
    });
  }
};

module.exports = {
  addToWishlist,
  getWishlist,
  removeWishlist
};