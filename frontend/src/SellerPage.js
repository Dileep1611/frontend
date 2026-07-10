import React, { useState, useEffect } from "react";
import "./SellerPage.css";

// Helper function to format currency in Indian Rupees
function fmtRupees(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

export default function SellerPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const sellerEmail = localStorage.getItem("email") || "seller@nexisretail.com";

  // State elements connected to backend
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  // Profile configuration (stored locally or synchronized)
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("seller_profile");
    if (saved) return JSON.parse(saved);

    const initial = {
      storeName: localStorage.getItem("user") || "Nexis Retail",
      storeEmail: sellerEmail,
      description: "Premier distributor of high-end accessories, lifestyle bags, and premium electronics.",
      bankName: "State Bank of India",
      accountNumber: "39201948572",
      ifscCode: "SBIN0004561",
      bannerUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800",
      role: "Seller",
      status: "Active"
    };
    localStorage.setItem("seller_profile", JSON.stringify(initial));
    return initial;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("seller_notifications");
    if (saved) return JSON.parse(saved);

    const initial = [
      {
        id: 1,
        type: "Product Added",
        message: "Connect to database migration complete. Active listings linked.",
        time: new Date().toLocaleString("en-US", { hour12: true }),
        unread: true
      }
    ];
    localStorage.setItem("seller_notifications", JSON.stringify(initial));
    return initial;
  });

  const [profileForm, setProfileForm] = useState({ ...profile });

  // Load backend data on mount
  useEffect(() => {
    fetchProducts();
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync profile & notifications to local storage
  useEffect(() => {
    localStorage.setItem("seller_profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("seller_notifications", JSON.stringify(notifications));
  }, [notifications]);

  // Fetch products from database
  async function fetchProducts() {
    try {
      const res = await fetch(`http://localhost:5000/api/products?seller_email=${sellerEmail}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data);
      }
    } catch (err) {
      console.log("Fetch products error:", err);
      triggerToast("Error fetching products from database.");
    }
  }

  // Fetch orders from database
  async function fetchOrders() {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/seller/${sellerEmail}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        const mappedOrders = data.map((o) => ({
          id: "SLR-" + o.id,
          dbId: o.id,
          customerName: o.user_email.split("@")[0],
          customerEmail: o.user_email,
          productName: o.product_name,
          productPrice: Number(o.product_price),
          quantity: o.quantity,
          date: o.created_at ? new Date(o.created_at).toISOString().split("T")[0] : "2026-06-29",
          status: o.order_status,
          address: "Verified customer checkout shipping address."
        }));
        setOrders(mappedOrders);
      }
    } catch (err) {
      console.log("Fetch orders error:", err);
      triggerToast("Error fetching orders from database.");
    }
  }

  // Product Form states
  const [editId, setEditId] = useState(null);
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState("");
  const [desc, setDesc] = useState("");
  const [stock, setStock] = useState("10");

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [orderFilter, setOrderFilter] = useState("all");

  // Modals state
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(null);
  const [selectedOrderDetail, setSelectedOrderDetail] = useState(null);

  // Success message toast
  const [toastMessage, setToastMessage] = useState("");
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // Add notification helper
  const addNotification = (type, message) => {
    const newNotif = {
      id: Date.now(),
      type: type,
      message: message,
      time: new Date().toLocaleString("en-US", { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true }),
      unread: true
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Add or Update Product in Postgres
  async function handleSaveProduct(e) {
    e.preventDefault();
    if (!productName || !price || !category || !image) {
      alert("Please fill in all required fields.");
      return;
    }

    const numericPrice = parseFloat(price);
    const numericStock = parseInt(stock) || 0;
    if (isNaN(numericPrice) || numericPrice <= 0) {
      alert("Please enter a valid positive price.");
      return;
    }

    try {
      if (editId) {
        // PUT /api/products/:id
        const res = await fetch(`http://localhost:5000/api/products/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: productName,
            price: numericPrice,
            category: category,
            image: image,
            description: desc,
            stock: numericStock
          })
        });
        const data = await res.json();
        if (data.success) {
          triggerToast(`Product "${productName}" updated!`);
          addNotification("Product Added", `Product "${productName}" was updated in PostgreSQL database.`);
          setEditId(null);
          fetchProducts();
        }
      } else {
        // POST /api/products
        const res = await fetch("http://localhost:5000/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: productName,
            price: numericPrice,
            category: category,
            image: image,
            description: desc,
            stock: numericStock,
            seller_email: sellerEmail
          })
        });
        const data = await res.json();
        if (data.success) {
          triggerToast(`Product "${productName}" published successfully!`);
          addNotification("Product Added", `"${productName}" was published to PostgreSQL database.`);
          fetchProducts();
        }
      }

      // Reset Form fields
      setProductName("");
      setPrice("");
      setCategory("");
      setImage("");
      setDesc("");
      setStock("10");
      setActiveTab("myproducts"); // Auto Redirect

    } catch (err) {
      console.log("Save product error:", err);
      triggerToast("Failed to save product in database.");
    }
  }

  // Edit Product details
  function handleEditProduct(product) {
    setEditId(product.id);
    setProductName(product.name);
    setPrice(product.price.toString());
    setCategory(product.cat || product.category || "");
    setImage(product.image);
    setDesc(product.description || "");
    setStock((product.stock || 0).toString());
    setActiveTab("addproduct");
  }

  // Stock adjustments inline
  async function updateStockQty(id, delta) {
    const product = products.find((p) => p.id === id);
    if (!product) return;

    const newStock = Math.max(0, (product.stock || 0) + delta);

    try {
      const res = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: product.name,
          price: product.price,
          category: product.cat || product.category,
          image: product.image,
          description: product.description || "",
          stock: newStock
        })
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Stock inventory adjusted.");
        fetchProducts();
      }
    } catch (err) {
      console.log("Stock update error:", err);
      triggerToast("Failed to update stock in database.");
    }
  }

  // Delete Product
  async function confirmDeleteProduct() {
    if (showConfirmModal) {
      try {
        const res = await fetch(`http://localhost:5000/api/products/${showConfirmModal}`, {
          method: "DELETE"
        });
        const data = await res.json();
        if (data.success) {
          triggerToast("Product removed successfully.");
          addNotification("Product Added", `Product catalog item ID ${showConfirmModal} was deleted.`);
          fetchProducts();
        }
      } catch (err) {
        console.log("Delete product error:", err);
        triggerToast("Failed to delete product from database.");
      }
      setShowConfirmModal(null);
    }
  }

  // Process Orders: change status
  async function changeOrderStatus(orderId, newStatus) {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    try {
      const res = await fetch(`http://localhost:5000/api/orders/status/${order.dbId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(`Order status set to ${newStatus}`);
        addNotification("New Orders", `Order ${orderId} has been updated to: ${newStatus}.`);

        if (newStatus === "Delivered") {
          addNotification("Revenue Updates", `Received revenue payout of ${fmtRupees(order.productPrice * order.quantity)} for order ${orderId}.`);
        }

        fetchOrders();
        
        if (selectedOrderDetail && selectedOrderDetail.id === orderId) {
          setSelectedOrderDetail({ ...selectedOrderDetail, status: newStatus });
        }
      }
    } catch (err) {
      console.log("Order status update error:", err);
      triggerToast("Failed to update status in database.");
    }
  }

  // Delete Order from database
  async function handleDeleteOrder(order) {
    if (window.confirm(`Are you sure you want to remove order ${order.id} from your records?`)) {
      try {
        const res = await fetch(`http://localhost:5000/api/orders/${order.dbId}`, {
          method: "DELETE"
        });
        const data = await res.json();
        if (data.success) {
          triggerToast("Order removed successfully.");
          fetchOrders();
          if (selectedOrderDetail && selectedOrderDetail.id === order.id) {
            setSelectedOrderDetail(null);
          }
        }
      } catch (err) {
        console.log("Delete order error:", err);
        triggerToast("Failed to delete order from database.");
      }
    }
  }

  // Save Store Settings
  function handleSaveProfile(e) {
    e.preventDefault();
    setProfile({ ...profileForm });
    triggerToast("Store profile updated!");
  }

  // Notifications Helpers
  function markAllNotificationsRead() {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
    triggerToast("All notifications marked as read.");
  }

  function clearNotifications() {
    setNotifications([]);
    triggerToast("Notification list cleared.");
  }

  // Calculations for Stats (Dashboard Cards)
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "Pending").length;
  const deliveredOrders = orders.filter((o) => o.status === "Delivered").length;
  const cancelledOrders = orders.filter((o) => o.status === "Cancelled").length;
  const grossRevenue = orders.filter((o) => o.status === "Delivered").reduce((sum, order) => sum + (Number(order.productPrice) * order.quantity), 0);

  // Revenue Workspace calculations
  const totalCommissionedRevenue = grossRevenue;
  const productsSold = orders.filter((o) => o.status === "Delivered").reduce((sum, order) => sum + order.quantity, 0);

  // Today's & Monthly Revenue calculations
  const todayDateStr = new Date().toISOString().split("T")[0];
  const todayRevenue = orders
    .filter((o) => o.status === "Delivered" && o.date === todayDateStr)
    .reduce((sum, order) => sum + (order.productPrice * order.quantity), 0);
  
  const currentMonthStr = new Date().toISOString().substring(0, 7);
  const monthlyRevenue = orders
    .filter((o) => o.status === "Delivered" && o.date.startsWith(currentMonthStr))
    .reduce((sum, order) => sum + (order.productPrice * order.quantity), 0);

  // Revenue Table data grouped by Date
  const groupedRevenueByDate = () => {
    const datesMap = {};
    orders.forEach((o) => {
      if (o.status === "Delivered") {
        const amt = o.productPrice * o.quantity;
        if (!datesMap[o.date]) {
          datesMap[o.date] = { date: o.date, count: 0, revenue: 0, ids: [] };
        }
        datesMap[o.date].count += o.quantity;
        datesMap[o.date].revenue += amt;
        datesMap[o.date].ids.push(o.id);
      }
    });



    return Object.values(datesMap).sort((a, b) => b.date.localeCompare(a.date));
  };

  const revenueTableData = groupedRevenueByDate();

  return (
    <div className="seller-page">
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: "fixed",
          top: "80px",
          right: "20px",
          backgroundColor: "var(--seller-primary-dark)",
          color: "white",
          padding: "12px 24px",
          borderRadius: "var(--seller-radius-md)",
          boxShadow: "var(--seller-shadow-lg)",
          zIndex: 1000,
          fontWeight: "600",
          fontSize: "14px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          animation: "slideIn 0.3s ease-out"
        }}>
          {toastMessage}
        </div>
      )}

      {/* Page Header */}
      <div className="dashboard-header">
        <div>
          <h1>Welcome, {profile.storeName}</h1>
        </div>
        <div className="header-date">
          {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "short", day: "numeric" })}
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="seller-layout">
        {/* Sidebar */}
        <div className="seller-sidebar">
          <div
            className={`sidebar-item ${activeTab === "dashboard" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </div>
          <div
            className={`sidebar-item ${activeTab === "addproduct" ? "active-sidebar" : ""}`}
            onClick={() => {
              if (!editId) {
                setProductName("");
                setPrice("");
                setCategory("");
                setImage("");
                setDesc("");
                setStock("10");
              }
              setActiveTab("addproduct");
            }}
          >
            Add Product
          </div>
          <div
            className={`sidebar-item ${activeTab === "myproducts" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("myproducts")}
          >
            My Products
          </div>
          <div
            className={`sidebar-item ${activeTab === "orders" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            Order Management
            {pendingOrders > 0 && (
              <span style={{ marginLeft: "auto", background: "var(--seller-danger)", color: "white", borderRadius: "50%", width: "18px", height: "18px", fontSize: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700" }}>
                {pendingOrders}
              </span>
            )}
          </div>
          <div
            className={`sidebar-item ${activeTab === "revenue" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("revenue")}
          >
            Revenue
          </div>
          <div
            className={`sidebar-item ${activeTab === "profile" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("profile")}
          >
            Seller Profile
          </div>
          <div
            className={`sidebar-item ${activeTab === "notifications" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("notifications")}
          >
            Notifications
            {notifications.filter(n => n.unread).length > 0 && (
              <span style={{ marginLeft: "auto", background: "var(--seller-primary)", color: "white", borderRadius: "50%", width: "18px", height: "18px", fontSize: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700" }}>
                {notifications.filter(n => n.unread).length}
              </span>
            )}
          </div>
        </div>

        {/* Content Workspace */}
        <div className="seller-content">
          
          {/* WORKSPACE 1: DASHBOARD */}
          {activeTab === "dashboard" && (
            <>
              {/* SPECIFICATION CARD GRID */}
              <div className="dashboard-cards">
                <div className="dashboard-card">
                  <h3>Total Products</h3>
                  <p>{totalProducts}</p>
                  <span style={{ fontSize: "12px", color: "var(--seller-text-muted)", display: "block", marginTop: "8px" }}>
                    Catalog items in database
                  </span>
                </div>
                <div className="dashboard-card">
                  <h3>Total Orders</h3>
                  <p>{totalOrders}</p>
                  <span style={{ fontSize: "12px", color: "var(--seller-text-muted)", display: "block", marginTop: "8px" }}>
                    Postgres incoming order logs
                  </span>
                </div>
                <div className="dashboard-card">
                  <h3>Pending Orders</h3>
                  <p>{pendingOrders}</p>
                  <span style={{ fontSize: "12px", color: pendingOrders > 0 ? "var(--seller-warning)" : "var(--seller-text-muted)", display: "block", marginTop: "8px", fontWeight: pendingOrders > 0 ? "600" : "normal" }}>
                    {pendingOrders > 0 ? "Awaiting processing dispatch" : "All orders dispatched"}
                  </span>
                </div>
                <div className="dashboard-card">
                  <h3>Delivered Orders</h3>
                  <p>{deliveredOrders}</p>
                  <span style={{ fontSize: "12px", color: "var(--seller-text-muted)", display: "block", marginTop: "8px" }}>
                    Successfully completed orders
                  </span>
                </div>
                <div className="dashboard-card">
                  <h3>Cancelled Orders</h3>
                  <p>{cancelledOrders}</p>
                  <span style={{ fontSize: "12px", color: "var(--seller-text-muted)", display: "block", marginTop: "8px" }}>
                    Voided/Refunded order logs
                  </span>
                </div>
                <div className="dashboard-card">
                  <h3>Revenue</h3>
                  <p>{fmtRupees(grossRevenue)}</p>
                  <span style={{ fontSize: "12px", color: "var(--seller-text-muted)", display: "block", marginTop: "8px" }}>
                    Completed gross database sales
                  </span>
                </div>
              </div>

              {/* Lower Section (Stock warning + Activity list) */}
              <div className="split-sections">
                <div className="list-panel">
                  <h3>Low Inventory Alerts</h3>
                  <div className="list-items">
                    {products.filter((p) => (p.stock || 0) <= 3).length === 0 ? (
                      <p style={{ color: "var(--seller-text-muted)", fontSize: "14px" }}>🎉 All products healthy in stock.</p>
                    ) : (
                      products
                        .filter((p) => (p.stock || 0) <= 3)
                        .map((p) => (
                          <div key={p.id} className="list-item-row">
                            <div className="list-item-left">
                              <img src={p.image} alt={p.name} className="list-item-avatar" />
                              <div>
                                <div className="list-item-title">{p.name}</div>
                                <div className="list-item-subtitle">Only {p.stock} items remaining</div>
                              </div>
                            </div>
                            <button
                              onClick={() => updateStockQty(p.id, 10)}
                              className="action-btn edit"
                              style={{ padding: "6px 12px", fontSize: "12px" }}
                            >
                              Restock (+10)
                            </button>
                          </div>
                        ))
                    )}
                  </div>
                </div>

                <div className="list-panel">
                  <h3>Recent Notifications</h3>
                  <div className="list-items">
                    {notifications.slice(0, 4).map((n) => (
                      <div key={n.id} className="list-item-row" style={{ cursor: "pointer" }} onClick={() => setActiveTab("notifications")}>
                        <div className="list-item-left">
                          <span style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            background: n.unread ? "var(--seller-primary)" : "var(--seller-border)",
                            display: "inline-block"
                          }}></span>
                          <div>
                            <div className="list-item-title" style={{ fontWeight: n.unread ? "700" : "500" }}>{n.type}</div>
                            <div className="list-item-subtitle" style={{ fontSize: "11px" }}>{n.message}</div>
                          </div>
                        </div>
                        <span style={{ fontSize: "10px", color: "var(--seller-text-muted)" }}>{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* WORKSPACE 2: ADD PRODUCT */}
          {activeTab === "addproduct" && (
            <div className="seller-form">
              <h2>{editId ? "Update Product Details" : "Publish New Product"}</h2>
              <form onSubmit={handleSaveProduct}>
                <div className="form-field">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    placeholder="Enter product title..."
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Category *</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} required>
                      <option value="">Select Category</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Accessories">Accessories</option>
                      <option value="Bags">Bags</option>
                      <option value="Fashion">Fashion</option>
                      <option value="Footwear">Footwear</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Price (₹) *</label>
                    <input
                      type="number"
                      placeholder="e.g. 2999"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Stock Qty *</label>
                    <input
                      type="number"
                      placeholder="e.g. 10"
                      min="0"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Image URL *</label>
                    <input
                      type="text"
                      placeholder="Paste image url..."
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Preset sample images selection removed */}

                {/* Product Image Preview section removed */}

                <div className="form-field">
                  <label>Description</label>
                  <textarea
                    placeholder="Enter detailed description of catalog specifications..."
                    rows="4"
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                  ></textarea>
                </div>

                <div style={{ display: "flex", gap: "16px", marginTop: "16px" }}>
                  <button type="submit" className="add-product-btn" style={{ flex: 2 }}>
                    {editId ? "Update Product" : "Publish Product"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditId(null);
                      setProductName("");
                      setPrice("");
                      setCategory("");
                      setImage("");
                      setDesc("");
                      setStock("10");
                      setActiveTab("myproducts");
                    }}
                    className="action-btn"
                    style={{ flex: 1, border: "1px solid var(--seller-border)", background: "white", color: "var(--seller-text)", cursor: "pointer" }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* WORKSPACE 3: MY PRODUCTS */}
          {activeTab === "myproducts" && (
            <div className="admin-table">
              <div className="table-header-controls">
                <h2>My Products</h2>
                <div className="product-search-wrapper">
                  <input
                    type="text"
                    placeholder="Search Products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="product-search"
                    style={{ paddingLeft: "14px" }}
                  />
                </div>
              </div>

              {/* Status Tab filters */}
              <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
                {["all", "in stock", "low stock", "out of stock"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    style={{
                      padding: "6px 14px",
                      fontSize: "13px",
                      borderRadius: "20px",
                      border: "1px solid var(--seller-border)",
                      background: filterStatus === st ? "var(--seller-primary-dark)" : "var(--seller-card-bg)",
                      color: filterStatus === st ? "white" : "var(--seller-text-muted)",
                      fontWeight: "600",
                      cursor: "pointer",
                      textTransform: "capitalize",
                      transition: "var(--seller-transition)"
                    }}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="seller-table-container">
                <table className="seller-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock Qty</th>
                      <th>Product Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="table-empty-state">
                          <h3>No Products Available</h3>
                          <p>List your first item to begin sales operations.</p>
                        </td>
                      </tr>
                    ) : products
                        .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
                        .filter((p) => {
                          if (filterStatus === "all") return true;
                          return (p.status || "In Stock").toLowerCase() === filterStatus;
                        }).length === 0 ? (
                          <tr>
                            <td colSpan="6" className="table-empty-state">
                              <h3>No matching products found</h3>
                              <p>Refine search or change stock filters.</p>
                            </td>
                          </tr>
                        ) : (
                          products
                            .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
                            .filter((p) => {
                              if (filterStatus === "all") return true;
                              return (p.status || "In Stock").toLowerCase() === filterStatus;
                            })
                            .map((product) => (
                              <tr key={product.id}>
                                <td>
                                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                    <img src={product.image} alt={product.name} style={{ width: "40px", height: "40px", borderRadius: "6px", objectFit: "cover", background: "#f3f4f6" }} />
                                    <div style={{ fontWeight: "700", maxWidth: "260px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={product.name}>
                                      {product.name}
                                    </div>
                                  </div>
                                </td>
                                <td>{product.cat || product.category}</td>
                                <td style={{ fontWeight: "600" }}>{fmtRupees(product.price)}</td>
                                <td>
                                  <div className="stock-adjust-group">
                                    <button onClick={() => updateStockQty(product.id, -1)} className="stock-btn">−</button>
                                    <span style={{ fontWeight: "700", width: "24px", textAlign: "center" }}>{product.stock}</span>
                                    <button onClick={() => updateStockQty(product.id, 1)} className="stock-btn">+</button>
                                  </div>
                                </td>
                                <td>
                                  <span className={`status-pill ${(product.status || "In Stock").replace(" ", "").toLowerCase()}`}>
                                    {product.status || "In Stock"}
                                  </span>
                                </td>
                                <td>
                                  <div className="action-btn-group" style={{ justifyContent: "flex-end" }}>
                                    <button onClick={() => handleEditProduct(product)} className="action-btn edit">
                                      Edit
                                    </button>
                                    <button onClick={() => setShowConfirmModal(product.id)} className="action-btn delete">
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                        )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* WORKSPACE 4: ORDER MANAGEMENT */}
          {activeTab === "orders" && (
            <div className="admin-table">
              <div className="table-header-controls">
                <h2>Order Management</h2>
                <div style={{ display: "flex", gap: "12px" }}>
                  <select
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "8px",
                      border: "1px solid var(--seller-border)",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  >
                    <option value="all">All Orders</option>
                    <option value="Pending">Pending Orders</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="seller-table-container">
                <table className="seller-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Product details</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.filter((o) => orderFilter === "all" || o.status === orderFilter).length === 0 ? (
                      <tr>
                        <td colSpan="7" className="table-empty-state">
                          <h3>No Orders Available</h3>
                          <p>Purchased customer invoices will appear here.</p>
                        </td>
                      </tr>
                    ) : (
                      orders
                        .filter((o) => orderFilter === "all" || o.status === orderFilter)
                        .map((order) => (
                          <tr key={order.id}>
                            <td style={{ fontWeight: "700", color: "var(--seller-primary-dark)" }}>
                              <span style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => setSelectedOrderDetail(order)}>
                                {order.id}
                              </span>
                            </td>
                            <td>{order.date}</td>
                            <td>
                              <div style={{ fontWeight: "600" }}>{order.customerName}</div>
                              <div style={{ fontSize: "11px", color: "var(--seller-text-muted)" }}>{order.customerEmail}</div>
                            </td>
                            <td>
                              <div style={{ maxWidth: "220px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={order.productName}>
                                {order.productName}
                              </div>
                              <span style={{ fontSize: "12px", color: "var(--seller-text-muted)" }}>Qty: {order.quantity}</span>
                            </td>
                            <td style={{ fontWeight: "700" }}>{fmtRupees(order.productPrice * order.quantity)}</td>
                            <td>
                              <span className={`status-pill ${order.status.toLowerCase()}`}>{order.status}</span>
                            </td>
                            <td>
                              <div className="action-btn-group" style={{ justifyContent: "flex-end" }}>
                                {order.status === "Pending" && (
                                  <>
                                    <button onClick={() => changeOrderStatus(order.id, "Shipped")} className="action-btn process">
                                      Ship
                                    </button>
                                    <button onClick={() => changeOrderStatus(order.id, "Cancelled")} className="action-btn delete">
                                      Cancel
                                    </button>
                                  </>
                                )}
                                {order.status === "Shipped" && (
                                  <>
                                    <button onClick={() => changeOrderStatus(order.id, "Delivered")} className="action-btn process" style={{ background: "var(--seller-success)" }}>
                                      Deliver
                                    </button>
                                    <button onClick={() => changeOrderStatus(order.id, "Cancelled")} className="action-btn delete">
                                      Cancel
                                    </button>
                                  </>
                                )}
                                {order.status === "Delivered" && (
                                  <span style={{ fontSize: "12px", color: "var(--seller-success)", fontWeight: "600", marginRight: "8px" }}>Completed ✓</span>
                                )}
                                {order.status === "Cancelled" && (
                                  <span style={{ fontSize: "12px", color: "var(--seller-danger)", fontWeight: "600", marginRight: "8px" }}>Cancelled ✕</span>
                                )}
                                <button onClick={() => handleDeleteOrder(order)} className="action-btn delete" style={{ background: "#ef4444", color: "white", padding: "4px 8px", fontSize: "11px", marginLeft: "4px" }}>
                                  Remove
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* WORKSPACE 5: REVENUE */}
          {activeTab === "revenue" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* SPECIFICATION REVENUE CARDS */}
              <div className="dashboard-cards">
                <div className="dashboard-card">
                  <h3>Today's Revenue</h3>
                  <p>{fmtRupees(todayRevenue)}</p>
                  <span style={{ fontSize: "12px", color: "var(--seller-text-muted)", display: "block", marginTop: "8px" }}>
                    Completed sales today
                  </span>
                </div>
                <div className="dashboard-card">
                  <h3>Monthly Revenue</h3>
                  <p>{fmtRupees(monthlyRevenue)}</p>
                  <span style={{ fontSize: "12px", color: "var(--seller-text-muted)", display: "block", marginTop: "8px" }}>
                    Completed June 2026 sales
                  </span>
                </div>
                <div className="dashboard-card">
                  <h3>Total Revenue</h3>
                  <p>{fmtRupees(totalCommissionedRevenue)}</p>
                  <span style={{ fontSize: "12px", color: "var(--seller-text-muted)", display: "block", marginTop: "8px" }}>
                    Grand lifetime earnings
                  </span>
                </div>
                <div className="dashboard-card">
                  <h3>Products Sold</h3>
                  <p>{productsSold}</p>
                  <span style={{ fontSize: "12px", color: "var(--seller-text-muted)", display: "block", marginTop: "8px" }}>
                    Delivered product items count
                  </span>
                </div>
              </div>

              {/* SPECIFICATION REVENUE TABLE */}
              <div className="admin-table">
                <div className="table-header-controls">
                  <h2>Revenue Table</h2>
                  {grossRevenue > 0 && (
                    <button
                      onClick={() => setShowPayoutModal(true)}
                      style={{
                        background: "var(--seller-primary)",
                        color: "white",
                        border: "none",
                        padding: "8px 16px",
                        borderRadius: "8px",
                        fontWeight: "600",
                        fontSize: "13px",
                        cursor: "pointer",
                        transition: "var(--seller-transition)"
                      }}
                    >
                      Trigger Bank Payout
                    </button>
                  )}
                </div>
                
                <div className="seller-table-container">
                  <table className="seller-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Orders</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {revenueTableData.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="table-empty-state">
                            <h3>No Transaction Data</h3>
                            <p>Revenue tables populate once orders are marked Delivered.</p>
                          </td>
                        </tr>
                      ) : (
                        revenueTableData.map((row, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: "700" }}>{row.date}</td>
                            <td>
                              <div style={{ fontWeight: "600" }}>{row.count} products sold</div>
                              <div style={{ fontSize: "11px", color: "var(--seller-text-muted)" }}>Orders: {row.ids.join(", ")}</div>
                            </td>
                            <td style={{ fontWeight: "800", color: "var(--seller-success)" }}>
                              {fmtRupees(row.revenue)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* WORKSPACE 6: SELLER PROFILE */}
          {activeTab === "profile" && (
            <div className="profile-card-grid">
              {/* SPECIFICATION PROFILE DISPLAY */}
              <div className="profile-avatar-card">
                <div className="seller-avatar-circle">
                  {profile.storeName ? profile.storeName.charAt(0).toUpperCase() : "S"}
                </div>
                <h3 style={{ fontSize: "20px", fontWeight: "700", color: "var(--seller-text)" }}>{profile.storeName}</h3>
                <p style={{ color: "var(--seller-text-muted)", fontSize: "13px" }}>{profile.storeEmail}</p>
                
                <div style={{ width: "100%", textAlign: "left", marginTop: "24px", borderTop: "1px solid var(--seller-border)", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div>
                    <span style={{ fontSize: "10px", fontWeight: "700", color: "var(--seller-text-muted)", textTransform: "uppercase" }}>Role</span>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--seller-text)" }}>{profile.role}</div>
                  </div>
                  <div>
                    <span style={{ fontSize: "10px", fontWeight: "700", color: "var(--seller-text-muted)", textTransform: "uppercase" }}>Status</span>
                    <div>
                      <span className="status-pill instock" style={{ display: "inline-block", padding: "2px 8px", fontSize: "11px" }}>{profile.status}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Edit Store Settings */}
              <div className="seller-form" style={{ width: "100%", margin: "0" }}>
                <h2>Merchant Configurations</h2>
                <form onSubmit={handleSaveProfile}>
                  <div className="form-field">
                    <label>Store Name *</label>
                    <input
                      type="text"
                      value={profileForm.storeName}
                      onChange={(e) => setProfileForm({ ...profileForm, storeName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label>Support Email *</label>
                    <input
                      type="email"
                      value={profileForm.storeEmail}
                      onChange={(e) => setProfileForm({ ...profileForm, storeEmail: e.target.value })}
                      required
                    />
                  </div>

                  {/* Store Banner URL field removed */}

                  <div className="form-field">
                    <label>Description</label>
                    <textarea
                      rows="3"
                      value={profileForm.description}
                      onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                    ></textarea>
                  </div>

                  <h3 style={{ fontSize: "15px", fontWeight: "700", borderBottom: "1px solid var(--seller-border)", paddingBottom: "8px", margin: "24px 0 16px 0" }}>
                    Payout Destination
                  </h3>

                  <div className="form-grid-2">
                    <div className="form-field">
                      <label>Bank Name</label>
                      <input
                        type="text"
                        value={profileForm.bankName}
                        onChange={(e) => setProfileForm({ ...profileForm, bankName: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label>IFSC Code</label>
                      <input
                        type="text"
                        value={profileForm.ifscCode}
                        onChange={(e) => setProfileForm({ ...profileForm, ifscCode: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Account Number</label>
                    <input
                      type="text"
                      value={profileForm.accountNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, accountNumber: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="add-product-btn">
                    Save Config
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* WORKSPACE 7: NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="admin-table">
              <div className="table-header-controls">
                <h2>Notifications</h2>
                <div style={{ display: "flex", gap: "8px" }}>
                  {notifications.filter(n => n.unread).length > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      style={{
                        background: "var(--seller-primary-light)",
                        color: "var(--seller-primary-dark)",
                        border: "1px solid var(--seller-primary)",
                        padding: "8px 16px",
                        borderRadius: "8px",
                        fontWeight: "600",
                        fontSize: "13px",
                        cursor: "pointer"
                      }}
                    >
                      Mark all as read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      onClick={clearNotifications}
                      style={{
                        background: "white",
                        color: "var(--seller-danger)",
                        border: "1px solid var(--seller-danger)",
                        padding: "8px 16px",
                        borderRadius: "8px",
                        fontWeight: "600",
                        fontSize: "13px",
                        cursor: "pointer"
                      }}
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>

              {/* Notification feed */}
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "16px" }}>
                {notifications.length === 0 ? (
                  <div className="table-empty-state">
                    <h3>No Notifications</h3>
                    <p>Alert feeds regarding product uploads and orders will display here.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="list-item-row"
                      style={{
                        padding: "16px 20px",
                        background: n.unread ? "var(--seller-primary-light)" : "white",
                        borderColor: n.unread ? "var(--seller-primary)" : "var(--seller-border)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                          <span style={{
                            padding: "3px 8px",
                            fontSize: "10px",
                            fontWeight: "700",
                            borderRadius: "12px",
                            textTransform: "uppercase",
                            background: n.type === "Product Added" ? "var(--seller-info-light)" : n.type === "New Orders" ? "var(--seller-warning-light)" : "var(--seller-success-light)",
                            color: n.type === "Product Added" ? "var(--seller-info)" : n.type === "New Orders" ? "var(--seller-warning)" : "var(--seller-success)"
                          }}>
                            {n.type}
                          </span>
                          <span style={{ fontSize: "11px", color: "var(--seller-text-muted)" }}>{n.time}</span>
                        </div>
                        <div style={{ fontSize: "14px", fontWeight: n.unread ? "700" : "500", color: "var(--seller-text)" }}>
                          {n.message}
                        </div>
                      </div>
                      {n.unread && (
                        <button
                          onClick={() => {
                            setNotifications(notifications.map(item => item.id === n.id ? { ...item, unread: false } : item));
                            triggerToast("Notification marked as read.");
                          }}
                          style={{
                            background: "none",
                            border: "none",
                            color: "var(--seller-primary-dark)",
                            fontSize: "12px",
                            fontWeight: "600",
                            cursor: "pointer",
                            textDecoration: "underline"
                          }}
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* MODAL: CONFIRM DELETE */}
      {showConfirmModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Confirm Deletion</h3>
              <button className="modal-close" onClick={() => setShowConfirmModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              Are you sure you want to remove this product from the e-commerce catalogue? This action is irreversible.
            </div>
            <div className="modal-actions">
              <button className="action-btn" style={{ background: "#e5e7eb", color: "#4b5563" }} onClick={() => setShowConfirmModal(null)}>Cancel</button>
              <button className="action-btn delete" onClick={confirmDeleteProduct}>Yes, Delete Product</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PAYOUT CONFIRMATION */}
      {showPayoutModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Payout Request Triggered</h3>
              <button className="modal-close" onClick={() => setShowPayoutModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p>Your request to withdraw ledger revenue of <strong>{fmtRupees(totalCommissionedRevenue)}</strong> has been filed.</p>
              <p style={{ marginTop: "12px" }}>
                Funds will be deposited to your bank account at <strong>{profile.bankName}</strong> (Account Ending **{profile.accountNumber.slice(-4)}) within 2-3 working days.
              </p>
            </div>
            <div className="modal-actions">
              <button className="action-btn process" onClick={() => {
                setShowPayoutModal(false);
                addNotification("Revenue Updates", `Triggered bank payout request of ${fmtRupees(totalCommissionedRevenue)}.`);
                triggerToast("Withdrawal process queued!");
              }}>
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DETAILED ORDER */}
      {selectedOrderDetail && (
        <div className="modal-overlay" onClick={() => setSelectedOrderDetail(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Invoice for Order {selectedOrderDetail.id}</h3>
              <button className="modal-close" onClick={() => setSelectedOrderDetail(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ color: "var(--seller-text)" }}>
              <div style={{ borderBottom: "1px solid var(--seller-border)", paddingBottom: "12px", marginBottom: "12px" }}>
                <p><strong>Order Date:</strong> {selectedOrderDetail.date}</p>
                <p><strong>Customer Name:</strong> {selectedOrderDetail.customerName}</p>
                <p><strong>Customer Email:</strong> {selectedOrderDetail.customerEmail}</p>
                <p><strong>Shipping Address:</strong> {selectedOrderDetail.address}</p>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                <div>
                  <strong>Item:</strong> {selectedOrderDetail.productName} (x{selectedOrderDetail.quantity})
                </div>
                <div style={{ fontWeight: "700" }}>
                  {fmtRupees(selectedOrderDetail.productPrice * selectedOrderDetail.quantity)}
                </div>
              </div>
              <div style={{ borderTop: "1px solid var(--seller-border)", paddingTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <strong>Status:</strong> <span className={`status-pill ${selectedOrderDetail.status.toLowerCase()}`} style={{ fontSize: "11px" }}>{selectedOrderDetail.status}</span>
                </div>
                <div>
                  <strong>Grand Total:</strong> {fmtRupees(selectedOrderDetail.productPrice * selectedOrderDetail.quantity)}
                </div>
              </div>
            </div>
            <div className="modal-actions">
              {selectedOrderDetail.status === "Pending" && (
                <button
                  className="action-btn process"
                  onClick={() => changeOrderStatus(selectedOrderDetail.id, "Shipped")}
                >
                  Ship Item
                </button>
              )}
              {selectedOrderDetail.status === "Shipped" && (
                <button
                  className="action-btn process"
                  style={{ background: "var(--seller-success)" }}
                  onClick={() => changeOrderStatus(selectedOrderDetail.id, "Delivered")}
                >
                  Deliver Item
                </button>
              )}
              <button className="action-btn" style={{ background: "#e5e7eb", color: "#4b5563" }} onClick={() => setSelectedOrderDetail(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
