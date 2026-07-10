const pool = require("../db");

// Place standard customer order
const placeOrder = async (req, res) => {
  try {
    const { user_email, orders } = req.body;

    for (const item of orders) {
      // Find the associated product to capture the seller's email
      const prodRes = await pool.query("SELECT seller_email FROM products WHERE id = $1", [item.id]);
      const seller_email = prodRes.rows[0]?.seller_email || null;

      await pool.query(
        `INSERT INTO orders
        (
          user_email,
          product_id,
          product_name,
          product_price,
          quantity,
          product_image,
          order_status,
          seller_email
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          user_email,
          item.id,
          item.name,
          item.price,
          item.qty,
          item.image,
          "Pending",
          seller_email
        ]
      );
    }

    res.json({
      success: true,
      message: "Order placed successfully"
    });

  } catch (err) {
    console.log("ORDER ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get orders by customer email (for customer order history)
const getOrders = async (req, res) => {
  try {
    const { email } = req.params;

    const result = await pool.query(
      "SELECT * FROM orders WHERE user_email = $1 ORDER BY created_at DESC",
      [email]
    );

    res.json(result.rows);

  } catch (err) {
    console.log("GET ORDERS ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get orders by seller email (for seller dashboard)
const getSellerOrders = async (req, res) => {
  try {
    const { email } = req.params;

    const result = await pool.query(
      "SELECT * FROM orders WHERE seller_email = $1 OR seller_email IS NULL ORDER BY created_at DESC",
      [email]
    );

    res.json(result.rows);

  } catch (err) {
    console.log("GET SELLER ORDERS ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Update order status (Shipped, Delivered, Cancelled)
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await pool.query(
      `UPDATE orders
       SET order_status = $1
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.json({
      success: true,
      message: `Order status set to ${status}`,
      order: result.rows[0]
    });

  } catch (err) {
    console.log("UPDATE STATUS ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Cancel order (customer side)
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `UPDATE orders
       SET order_status = 'Cancelled'
       WHERE id = $1`,
      [id]
    );

    res.json({
      success: true,
      message: "Order Cancelled"
    });

  } catch (err) {
    console.log("CANCEL ORDER ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM orders WHERE id = $1", [id]);
    res.json({
      success: true,
      message: "Order removed successfully"
    });
  } catch (err) {
    console.log("DELETE ORDER ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        o.*, 
        COALESCE(u.name, 'Nexis Retail') AS seller_name,
        COALESCE(p.category, 'General') AS category
       FROM orders o 
       LEFT JOIN users u ON o.seller_email = u.email
       LEFT JOIN products p ON o.product_id = p.id
       ORDER BY o.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.log("GET ALL ORDERS ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

module.exports = {
  placeOrder,
  getOrders,
  getSellerOrders,
  updateOrderStatus,
  cancelOrder,
  deleteOrder,
  getAllOrders
};