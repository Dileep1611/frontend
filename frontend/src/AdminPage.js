import React, { useState, useEffect } from "react";
import "./AdminPage.css";

// Helper function to format currency in Indian Rupees
function fmtRupees(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const adminName = localStorage.getItem("user") || "System Admin";

  const [pendingProducts, setPendingProducts] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Toast Messaging System
  const [toastMessage, setToastMessage] = useState("");
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  useEffect(() => {
    fetchProducts();
    fetchAccounts();
    fetchTransactions();
  }, []);

  async function fetchProducts() {
    try {
      const res = await fetch("http://localhost:5000/api/products?all=true");
      const data = await res.json();
      if (Array.isArray(data)) {
        const mapped = data.map(p => ({
          ...p,
          status: p.approval_status || "Approved"
        }));
        setPendingProducts(mapped);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  }

  async function fetchAccounts() {
    try {
      const res = await fetch("http://localhost:5000/api/auth/users");
      const data = await res.json();
      if (Array.isArray(data)) {
        const mapped = data.map(acc => ({
          ...acc,
          role: acc.role ? acc.role.charAt(0).toUpperCase() + acc.role.slice(1) : "Customer",
          joinedDate: acc.joinedDate ? new Date(acc.joinedDate).toISOString().split('T')[0] : "2026-06-29"
        }));
        setAccounts(mapped);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  }

  async function fetchTransactions() {
    try {
      const res = await fetch("http://localhost:5000/api/orders/admin/all");
      const data = await res.json();
      if (Array.isArray(data)) {
        const mapped = data.map(tx => {
          const totalAmount = Number(tx.product_price) * tx.quantity;
          return {
            id: "TX-" + tx.id,
            dbId: tx.id,
            userEmail: tx.user_email,
            sellerName: tx.seller_name || tx.seller_email || "Nexis Retail",
            category: tx.category || "General",
            totalAmount,
            commission: totalAmount * 0.1, // 10%
            status: tx.order_status === "Delivered" ? "Cleared" : 
                    tx.order_status === "Cancelled" ? "Cancelled" : "Processing",
            date: tx.created_at ? new Date(tx.created_at).toISOString().split('T')[0] : "2026-06-29"
          };
        });
        setTransactions(mapped);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
    }
  }

  useEffect(() => {
    const list = [];
    let idx = 1;
    pendingProducts.forEach(p => {
      if (p.status === "Pending") {
        list.push({
          id: idx++,
          type: "Product Submitted",
          message: `Seller '${p.seller_name}' submitted '${p.name}' for approval.`,
          time: p.created_at ? new Date(p.created_at).toLocaleTimeString() : "Just now",
          unread: true
        });
      }
    });
    accounts.forEach(acc => {
      if (acc.status === "Suspended") {
        list.push({
          id: idx++,
          type: "Account Suspended",
          message: `${acc.role} account for '${acc.name}' (${acc.email}) is currently Suspended.`,
          time: "Recently",
          unread: false
        });
      }
    });
    list.push({
      id: idx++,
      type: "Payout",
      message: "Batch payout of ₹42,500 cleared for verified merchants.",
      time: "2 days ago",
      unread: false
    });
    setNotifications(list);
  }, [pendingProducts, accounts]);

  // Filters for Accounts Management
  const [searchAccount, setSearchAccount] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  // Rejection modal helper
  const [rejectId, setRejectId] = useState(null);
  const [rejectComment, setRejectComment] = useState("");

  // Product Actions
  const handleApproveProduct = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/products/approve/${id}`, {
        method: "PUT"
      });
      const data = await res.json();
      if (data.success) {
        const prod = pendingProducts.find(p => p.id === id);
        triggerToast(`Product "${prod ? prod.name : id}" approved successfully.`);
        fetchProducts();
      }
    } catch (err) {
      console.error("Approve product error:", err);
      triggerToast("Failed to approve product.");
    }
  };

  const handleRejectClick = (id) => {
    setRejectId(id);
    setRejectComment("");
  };

  const submitReject = async () => {
    if (!rejectComment.trim()) {
      alert("Please enter a reason for rejection.");
      return;
    }
    try {
      const res = await fetch(`http://localhost:5000/api/products/reject/${rejectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comments: rejectComment })
      });
      const data = await res.json();
      if (data.success) {
        const prod = pendingProducts.find(p => p.id === rejectId);
        triggerToast(`Product "${prod ? prod.name : rejectId}" rejected.`);
        setRejectId(null);
        fetchProducts();
      }
    } catch (err) {
      console.error("Reject product error:", err);
      triggerToast("Failed to reject product.");
    }
  };

  // User Actions
  const toggleAccountStatus = async (id) => {
    const acc = accounts.find(a => a.id === id);
    if (!acc) return;
    const newStatus = acc.status === "Active" ? "Suspended" : "Active";
    try {
      const res = await fetch("http://localhost:5000/api/auth/users/status", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: acc.email, status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(`Account ${acc.name} status updated to ${newStatus}.`);
        fetchAccounts();
      }
    } catch (err) {
      console.error("Toggle account status error:", err);
      triggerToast("Failed to update account status.");
    }
  };

  const deleteAccount = async (id) => {
    const acc = accounts.find(a => a.id === id);
    if (!acc) return;
    if (window.confirm(`Are you sure you want to delete the account for ${acc.name}?`)) {
      try {
        const res = await fetch(`http://localhost:5000/api/auth/users/${id}`, {
          method: "DELETE"
        });
        const data = await res.json();
        if (data.success) {
          triggerToast(`Account for ${acc.name} removed from platform.`);
          fetchAccounts();
        }
      } catch (err) {
        console.error("Delete account error:", err);
        triggerToast("Failed to delete account.");
      }
    }
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    triggerToast("All alerts marked as read.");
  };

  // Dashboard Stats Calculations
  const stats = {
    grossSales: transactions.filter(tx => tx.status !== "Cancelled").reduce((sum, tx) => sum + Number(tx.totalAmount), 0),
    totalCommission: transactions.filter(tx => tx.status !== "Cancelled").reduce((sum, tx) => sum + Number(tx.commission), 0),
    totalUsers: accounts.filter(acc => acc.role.toLowerCase() === "customer").length,
    totalSellers: accounts.filter(acc => acc.role.toLowerCase() === "seller").length,
    pendingApprovals: pendingProducts.filter(p => p.status === "Pending").length
  };

  return (
    <div className="admin-page">
      {/* Toast Message */}
      {toastMessage && (
        <div className="admin-toast">
          <span>✓</span> {toastMessage}
        </div>
      )}

      {/* Header Dashboard Nav */}
      <div className="dashboard-header">
        <div>
          <h1>Welcome, {adminName}</h1>
        </div>
        <div className="header-date">
          <span className="dot"></span>
          {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "short", day: "numeric" })}
        </div>
      </div>

      {/* Admin Workspace Layout */}
      <div className="seller-layout">
        {/* Sidebar Nav */}
        <div className="seller-sidebar">
          <div
            className={`sidebar-item ${activeTab === "dashboard" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </div>
          <div
            className={`sidebar-item ${activeTab === "approvals" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("approvals")}
          >
            Product Approvals
            {stats.pendingApprovals > 0 && (
              <span className="sidebar-badge danger">{stats.pendingApprovals}</span>
            )}
          </div>
          <div
            className={`sidebar-item ${activeTab === "accounts" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("accounts")}
          >
            User & Seller Management
          </div>
          <div
            className={`sidebar-item ${activeTab === "analytics" ? "active-sidebar" : ""}`}
            onClick={() => setActiveTab("analytics")}
          >
            Sales Analytics
          </div>
        </div>

        {/* Workspace Panels */}
        <div className="seller-content">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === "dashboard" && (
            <>
              {/* Stat Cards */}
              <div className="dashboard-cards">
                <div className="dashboard-card">
                  <h3>Total Gross Sales</h3>
                  <p>{fmtRupees(stats.grossSales)}</p>
                  <span className="card-note">Platform transaction volume</span>
                </div>
                <div className="dashboard-card">
                  <h3>Platform Revenue</h3>
                  <p>{fmtRupees(stats.totalCommission)}</p>
                  <span className="card-note green">10% Platform fee cut</span>
                </div>
                <div className="dashboard-card">
                  <h3>Registered Users</h3>
                  <p>{stats.totalUsers}</p>
                  <span className="card-note">Customer accounts</span>
                </div>
                <div className="dashboard-card">
                  <h3>Verified Sellers</h3>
                  <p>{stats.totalSellers}</p>
                  <span className="card-note">Active merchants</span>
                </div>
                <div className="dashboard-card">
                  <h3>Pending Approvals</h3>
                  <p>{stats.pendingApprovals}</p>
                  <span className={`card-note ${stats.pendingApprovals > 0 ? "warning-txt" : ""}`}>
                    {stats.pendingApprovals > 0 ? "Awaiting review" : "Up to date"}
                  </span>
                </div>
              </div>

              {/* Graphical representation & logs split */}
              <div className="split-sections">
                <div className="list-panel">
                  <div className="panel-title-wrapper">
                    <h3>Recent Registrations & Alerts</h3>
                    <button onClick={markAllRead} className="link-btn-text">Mark all read</button>
                  </div>
                  <div className="list-items">
                    {notifications.map((n) => (
                      <div key={n.id} className="list-item-row">
                        <div className="list-item-left">
                          <span className={`activity-indicator ${n.unread ? "unread" : ""}`}></span>
                          <div>
                            <div className="list-item-title">{n.type}</div>
                            <div className="list-item-subtitle">{n.message}</div>
                          </div>
                        </div>
                        <span className="list-item-time">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="list-panel">
                  <h3>Product Approvals Queue Preview</h3>
                  <div className="list-items">
                    {pendingProducts.filter(p => p.status === "Pending").length === 0 ? (
                      <div className="empty-panel-state">
                        <p>🎉 All pending listings have been reviewed.</p>
                      </div>
                    ) : (
                      pendingProducts.filter(p => p.status === "Pending").slice(0, 3).map((p) => (
                        <div key={p.id} className="list-item-row">
                          <div className="list-item-left">
                            <img src={p.image} alt={p.name} className="list-item-avatar" />
                            <div>
                              <div className="list-item-title">{p.name}</div>
                              <div className="list-item-subtitle">Submitted by: {p.sellerName} • {fmtRupees(p.price)}</div>
                            </div>
                          </div>
                          <button
                            onClick={() => setActiveTab("approvals")}
                            className="action-btn edit"
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                          >
                            Review
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: PRODUCT APPROVALS */}
          {activeTab === "approvals" && (
            <div className="admin-table">
              <div className="table-header-controls">
                <h2>Product Approvals Queue</h2>
                <p>Approve or reject products submitted by sellers before they go public.</p>
              </div>

              <div className="approval-cards-grid">
                {pendingProducts.length === 0 ? (
                  <div className="empty-state-card">
                    <h3>No products found</h3>
                    <p>No merchant submissions are currently in queue.</p>
                  </div>
                ) : (
                  pendingProducts.map((p) => (
                    <div key={p.id} className="approval-card">
                      <div className="approval-card-img-wrapper">
                        <img src={p.image} alt={p.name} />
                        <span className={`status-badge-floating ${p.status.toLowerCase()}`}>
                          {p.status}
                        </span>
                      </div>
                      <div className="approval-card-body">
                        <span className="product-category-tag">{p.cat}</span>
                        <h3>{p.name}</h3>
                        <div className="seller-meta">
                          <span>Seller: <strong>{p.sellerName}</strong></span>
                          <span>({p.sellerEmail})</span>
                        </div>
                        <div className="product-specifications">
                          <div className="spec-item">
                            <span>Price:</span>
                            <strong>{fmtRupees(p.price)}</strong>
                          </div>
                          <div className="spec-item">
                            <span>Initial Stock:</span>
                            <strong>{p.stock} units</strong>
                          </div>
                        </div>
                        <p className="product-desc-text">{p.description}</p>
                        
                        {p.comments && (
                          <div className="admin-comments-box">
                            <strong>Note:</strong> {p.comments}
                          </div>
                        )}

                        {p.status === "Pending" && (
                          <div className="approval-actions">
                            <button
                              onClick={() => handleApproveProduct(p.id)}
                              className="action-btn approve"
                            >
                              Approve Listing
                            </button>
                            <button
                              onClick={() => handleRejectClick(p.id)}
                              className="action-btn reject"
                            >
                              Reject Listing
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: USER & SELLER MANAGEMENT */}
          {activeTab === "accounts" && (
            <div className="admin-table">
              <div className="table-header-controls">
                <div>
                  <h2>User &amp; Seller Management</h2>
                  <p>Suspend accounts, edit privileges, and manage platform safety.</p>
                </div>
                
                <div className="table-filters-container">
                  <input
                    type="text"
                    placeholder="Search accounts (name/email)..."
                    value={searchAccount}
                    onChange={(e) => setSearchAccount(e.target.value)}
                    className="account-search-input"
                  />
                  
                  <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="filter-select"
                  >
                    <option value="All">All Roles</option>
                    <option value="Customer">Customers</option>
                    <option value="Seller">Sellers</option>
                  </select>

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="filter-select"
                  >
                    <option value="All">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="seller-table-container">
                <table className="seller-table">
                  <thead>
                    <tr>
                      <th>Account Name</th>
                      <th>Email Address</th>
                      <th>Platform Role</th>
                      <th>Registration Date</th>
                      <th>Platform Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts
                      .filter(acc => {
                        const matchSearch = 
                          acc.name.toLowerCase().includes(searchAccount.toLowerCase()) || 
                          acc.email.toLowerCase().includes(searchAccount.toLowerCase());
                        const matchRole = filterRole === "All" || acc.role === filterRole;
                        const matchStatus = filterStatus === "All" || acc.status === filterStatus;
                        return matchSearch && matchRole && matchStatus;
                      }).length === 0 ? (
                        <tr>
                          <td colSpan="6" className="table-empty-state">
                            <h3>No matching accounts found</h3>
                            <p>Verify your search criteria or clear filters.</p>
                          </td>
                        </tr>
                      ) : (
                        accounts
                          .filter(acc => {
                            const matchSearch = 
                              acc.name.toLowerCase().includes(searchAccount.toLowerCase()) || 
                              acc.email.toLowerCase().includes(searchAccount.toLowerCase());
                            const matchRole = filterRole === "All" || acc.role === filterRole;
                            const matchStatus = filterStatus === "All" || acc.status === filterStatus;
                            return matchSearch && matchRole && matchStatus;
                          })
                          .map((acc) => (
                            <tr key={acc.id}>
                              <td style={{ fontWeight: "600" }}>{acc.name}</td>
                              <td>{acc.email}</td>
                              <td>
                                <span className={`role-badge ${acc.role.toLowerCase()}`}>
                                  {acc.role}
                                </span>
                              </td>
                              <td>{acc.joinedDate}</td>
                              <td>
                                <span className={`status-badge-inline ${acc.status.toLowerCase()}`}>
                                  {acc.status}
                                </span>
                              </td>
                              <td style={{ textAlign: "right" }}>
                                <div style={{ display: "inline-flex", gap: "8px", justifyContent: "flex-end" }}>
                                  <button
                                    onClick={() => toggleAccountStatus(acc.id)}
                                    className={`action-btn ${acc.status === "Active" ? "reject" : "approve"}`}
                                    style={{ padding: "6px 12px", fontSize: "12px", width: "95px" }}
                                  >
                                    {acc.status === "Active" ? "Suspend" : "Activate"}
                                  </button>
                                  <button
                                    onClick={() => deleteAccount(acc.id)}
                                    className="action-btn delete"
                                    style={{ padding: "6px 12px", fontSize: "12px" }}
                                  >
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

          {/* TAB 4: SALES ANALYTICS */}
          {activeTab === "analytics" && (
            <>
              {/* Analytics Header Summary */}
              <div className="dashboard-cards">
                <div className="dashboard-card">
                  <h3>Total Gross Sales</h3>
                  <p>{fmtRupees(stats.grossSales)}</p>
                  <span className="card-note">Across all merchant listings</span>
                </div>
                <div className="dashboard-card">
                  <h3>Collected Commissions</h3>
                  <p>{fmtRupees(stats.totalCommission)}</p>
                  <span className="card-note green">Completed payouts commission</span>
                </div>
                <div className="dashboard-card">
                  <h3>Average Ticket Size</h3>
                  <p>{fmtRupees(transactions.length ? stats.grossSales / transactions.length : 0)}</p>
                  <span className="card-note">Per checkout transaction</span>
                </div>
                <div className="dashboard-card">
                  <h3>Pending Commissions</h3>
                  <p>{fmtRupees(transactions.filter(tx => tx.status === "Processing").reduce((sum, tx) => sum + tx.commission, 0))}</p>
                  <span className="card-note">Processing clearing state</span>
                </div>
              </div>

              {/* Transactions Log Table */}
              <div className="admin-table" style={{ marginTop: "24px" }}>
                <h3>Platform Transactions Log</h3>
                <div className="seller-table-container" style={{ marginTop: "12px" }}>
                  <table className="seller-table">
                    <thead>
                      <tr>
                        <th>Transaction ID</th>
                        <th>User Email</th>
                        <th>Seller Merchant</th>
                        <th>Product Category</th>
                        <th>Amount</th>
                        <th>Commission (10%)</th>
                        <th>Clearing Status</th>
                        <th>Payment Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx) => (
                        <tr key={tx.id}>
                          <td style={{ fontWeight: "700" }}>{tx.id}</td>
                          <td>{tx.userEmail}</td>
                          <td style={{ fontWeight: "600" }}>{tx.sellerName}</td>
                          <td>{tx.category}</td>
                          <td style={{ fontWeight: "600" }}>{fmtRupees(tx.totalAmount)}</td>
                          <td style={{ fontWeight: "600", color: "var(--seller-primary-dark)" }}>{fmtRupees(tx.commission)}</td>
                          <td>
                            <span className={`status-badge-inline ${tx.status === "Cleared" ? "active" : "pending"}`}>
                              {tx.status}
                            </span>
                          </td>
                          <td>{tx.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

        </div>
      </div>

      {/* Reject Reason Modal Dialog */}
      {rejectId && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <h3>Reject Product Submission</h3>
            <p>Please provide a comment detailing the reason for rejection to the seller.</p>
            <textarea
              className="reject-textarea"
              placeholder="e.g., Image resolution too low, price doesn't match standard guidelines..."
              value={rejectComment}
              onChange={(e) => setRejectComment(e.target.value)}
              rows="4"
            />
            <div className="modal-actions">
              <button onClick={submitReject} className="action-btn reject">Submit Rejection</button>
              <button onClick={() => setRejectId(null)} className="action-btn cancel">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
