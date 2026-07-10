const pool = require("../db");

// Get all products or products filtered by seller_email (including legacy NULL sellers)
const getProducts = async (req, res) => {
  try {
    const { seller_email, all } = req.query;
    
    let queryText = `
      SELECT 
        p.id, 
        p.name, 
        p.price, 
        p.category AS cat, 
        p.image, 
        p.description, 
        p.stock, 
        p.status, 
        p.seller_email,
        p.approval_status,
        p.comments,
        COALESCE(u.name, 'Nexis Retail') AS seller_name
      FROM products p
      LEFT JOIN users u ON p.seller_email = u.email
    `;
    let queryParams = [];
    
    if (seller_email) {
      queryText += " WHERE p.seller_email = $1 OR p.seller_email IS NULL ";
      queryParams.push(seller_email);
    } else if (all !== "true") {
      // General customers can only view Approved products
      queryText += " WHERE p.approval_status = 'Approved' ";
    }
    
    queryText += " ORDER BY id DESC ";
    
    const result = await pool.query(queryText, queryParams);
    res.json(result.rows);
  } catch (err) {
    console.log("GET PRODUCTS ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Add new product catalog entry
const addProduct = async (req, res) => {
  try {
    const { name, price, category, image, description, stock, seller_email } = req.body;
    
    const numericStock = parseInt(stock) || 0;
    let status = "In Stock";
    if (numericStock === 0) status = "Out of Stock";
    else if (numericStock <= 3) status = "Low Stock";

    let approval_status = "Approved";
    if (seller_email && seller_email.endsWith("@seller.com")) {
      approval_status = "Pending";
    }

    const result = await pool.query(
      `INSERT INTO products 
       (name, price, category, image, description, stock, status, seller_email, approval_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, name, price, category AS cat, image, description, stock, status, seller_email, approval_status`,
      [name, price, category, image, description, numericStock, status, seller_email, approval_status]
    );

    res.json({
      success: true,
      message: "Product added successfully",
      product: result.rows[0]
    });
  } catch (err) {
    console.log("ADD PRODUCT ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Update existing product catalog entry
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category, image, description, stock } = req.body;
    
    const numericStock = parseInt(stock) || 0;
    let status = "In Stock";
    if (numericStock === 0) status = "Out of Stock";
    else if (numericStock <= 3) status = "Low Stock";

    const result = await pool.query(
      `UPDATE products
       SET name = $1, price = $2, category = $3, image = $4, description = $5, stock = $6, status = $7,
           approval_status = CASE WHEN seller_email LIKE '%@seller.com' THEN 'Pending' ELSE approval_status END,
           comments = CASE WHEN seller_email LIKE '%@seller.com' THEN '' ELSE comments END
       WHERE id = $8
       RETURNING id, name, price, category AS cat, image, description, stock, status, seller_email, approval_status, comments`,
      [name, price, category, image, description, numericStock, status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({
      success: true,
      message: "Product updated successfully",
      product: result.rows[0]
    });
  } catch (err) {
    console.log("UPDATE PRODUCT ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Delete product catalog entry
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query("DELETE FROM products WHERE id = $1 RETURNING id", [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({
      success: true,
      message: "Product deleted successfully"
    });
  } catch (err) {
    console.log("DELETE PRODUCT ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT 
        p.id, 
        p.name, 
        p.price, 
        p.category AS cat, 
        p.image, 
        p.description, 
        p.stock, 
        p.status, 
        p.seller_email,
        COALESCE(u.name, 'Nexis Retail') AS seller_name
      FROM products p
      LEFT JOIN users u ON p.seller_email = u.email
      WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json({ success: true, product: result.rows[0] });
  } catch (err) {
    console.log("GET PRODUCT BY ID ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const approveProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query(
      "UPDATE products SET approval_status = 'Approved', comments = 'Approved by administrator' WHERE id = $1",
      [id]
    );
    res.json({ success: true, message: "Product approved successfully" });
  } catch (err) {
    console.log("APPROVE PRODUCT ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

const rejectProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;
    await pool.query(
      "UPDATE products SET approval_status = 'Rejected', comments = $1 WHERE id = $2",
      [comments, id]
    );
    res.json({ success: true, message: "Product rejected successfully" });
  } catch (err) {
    console.log("REJECT PRODUCT ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getProductById,
  approveProduct,
  rejectProduct
};