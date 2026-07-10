const pool = require("../db");
const addReview = async (req, res) => {
  try {

    console.log(req.body);

    const {
      user_email,
      product_id,
      product_name,
      rating,
      review
    } = req.body;

    await pool.query(
      `INSERT INTO reviews
      (
        user_email,
        product_id,
        product_name,
        rating,
        review
      )
      VALUES ($1,$2,$3,$4,$5)`,
      [
        user_email,
        product_id,
        product_name,
        rating,
        review
      ]
    );

    res.json({
      success: true,
      message: "Review Added"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

const getReviews = async (req, res) => {
  try {

    const { productId } = req.params;

    const result = await pool.query(
      "SELECT * FROM reviews WHERE product_id = $1 ORDER BY id DESC",
      [productId]
    );

    res.json(result.rows);

  } catch (err) {

  console.log(err);

  res.status(500).json({
    success: false,
    message: err.message
  });

}
};

module.exports = {
  addReview,
  getReviews
};