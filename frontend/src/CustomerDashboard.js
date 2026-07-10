import React, { useState, useEffect } from "react";
import "./CustomerDashboard.css";

// Helper function to format currency in Indian Rupees
function fmt(n) {
  return "₹" + (n || 0).toLocaleString("en-IN");
}

export default function CustomerDashboard({
  user,
  onLogout,
  cart,
  setCart,
  addToCart,
  removeFromCart,
  changeQty,
  showToast,
  setPage,
  initialTab = "shop",
  selectedProduct,
  setSelectedProduct,
  selectedOrder,
  setSelectedOrder
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const email = localStorage.getItem("email") || "";

  // Core Data States
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [profile, setProfile] = useState({ name: user, email: email });

  // Form States
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOption, setSortOption] = useState("");
  const [reviewRating, setReviewRating] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [productReviews, setProductReviews] = useState([]);

  // Profile forms
  const [profileNameInput, setProfileNameInput] = useState(user);
  const [passwordInput, setPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");

  // Address form
  const [addrName, setAddrName] = useState("");
  const [addrMobile, setAddrMobile] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrPincode, setAddrPincode] = useState("");

  // Payment form
  const [paymentType, setPaymentType] = useState("");
  const [paymentValue, setPaymentValue] = useState("");

  // Product Details gallery, pincode and reviews states
  const [activeImage, setActiveImage] = useState("");
  const [pincode, setPincode] = useState("");
  const [deliveryMessage, setDeliveryMessage] = useState("");

  // Fetch initial data
  useEffect(() => {
    fetchProducts();
    fetchOrders();
    fetchWishlist();
    fetchAddresses();
    fetchPayments();
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update active tab if initialTab prop changes
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Fetch Reviews when selectedProduct changes
  useEffect(() => {
    if (selectedProduct) {
      fetchReviews(selectedProduct.id);
    }
  }, [selectedProduct]);

  // Set default gallery image
  useEffect(() => {
    if (selectedProduct) {
      setActiveImage(selectedProduct.image);
      setDeliveryMessage("");
      setPincode("");
    }
  }, [selectedProduct]);

  async function handleViewDetails(productId) {
    try {
      const res = await fetch(`http://localhost:5000/api/products/${productId}`);
      const data = await res.json();
      if (data.success && data.product) {
        setSelectedProduct(data.product);
      } else {
        const localProd = products.find((p) => p.id === productId);
        if (localProd) setSelectedProduct(localProd);
      }
    } catch (err) {
      console.error("Error fetching product details:", err);
      const localProd = products.find((p) => p.id === productId);
      if (localProd) setSelectedProduct(localProd);
    }
  }

  async function fetchProducts() {
    try {
      const res = await fetch("http://localhost:5000/api/products");
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  }

  async function fetchOrders() {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${email}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setOrders(data);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  }

  async function fetchWishlist() {
    try {
      const res = await fetch(`http://localhost:5000/api/wishlist/${email}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setWishlist(data);
      }
    } catch (err) {
      console.error("Error fetching wishlist:", err);
    }
  }

  async function fetchAddresses() {
    try {
      const res = await fetch(`http://localhost:5000/api/address/${email}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setAddresses(data);
      }
    } catch (err) {
      console.error("Error fetching addresses:", err);
    }
  }

  async function fetchPayments() {
    try {
      const res = await fetch(`http://localhost:5000/api/payment/${email}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setPayments(data);
      }
    } catch (err) {
      console.error("Error fetching payments:", err);
    }
  }

  async function fetchProfile() {
    try {
      const res = await fetch(`http://localhost:5000/api/auth/profile/${email}`);
      const data = await res.json();
      if (data && data.name) {
        setProfile(data);
        setProfileNameInput(data.name);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  }

  async function fetchReviews(productId) {
    try {
      const res = await fetch(`http://localhost:5000/api/reviews/${productId}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setProductReviews(data);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    }
  }

  // --- Actions ---

  async function handleCheckout() {
    try {
      const response = await fetch("http://localhost:5000/api/orders/place", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: email,
          orders: cart
        })
      });
      const data = await response.json();
      if (data.success) {
        showToast("Order placed successfully!");
        setCart([]);
        localStorage.removeItem("cart");
        fetchOrders();
        setPage("orders");
      } else {
        alert("Order failed: " + data.message);
      }
    } catch (err) {
      console.error("Checkout error:", err);
    }
  }

  async function handleCancelOrder(orderId) {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      try {
        const res = await fetch(`http://localhost:5000/api/orders/cancel/${orderId}`, {
          method: "PUT"
        });
        const data = await res.json();
        alert(data.message);
        fetchOrders();
      } catch (err) {
        console.error("Cancel order error:", err);
      }
    }
  }

  async function handleAddToWishlist(product) {
    try {
      const res = await fetch("http://localhost:5000/api/wishlist/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: email,
          product_id: product.id,
          product_name: product.name,
          product_price: product.price,
          product_image: product.image
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`${product.name} added to wishlist!`);
        fetchWishlist();
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("Add wishlist error:", err);
    }
  }

  async function handleRemoveFromWishlist(wishlistId) {
    try {
      await fetch(`http://localhost:5000/api/wishlist/${wishlistId}`, {
        method: "DELETE"
      });
      showToast("Removed from wishlist.");
      fetchWishlist();
    } catch (err) {
      console.error("Delete wishlist error:", err);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/auth/profile/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          name: profileNameInput
        })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("user", profileNameInput);
        showToast("Profile name updated.");
        fetchProfile();
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("Save profile error:", err);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (passwordInput !== confirmPasswordInput) {
      alert("Passwords do not match.");
      return;
    }
    try {
      const res = await fetch("http://localhost:5000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          password: passwordInput
        })
      });
      const data = await res.json();
      alert(data.message);
      setPasswordInput("");
      setConfirmPasswordInput("");
    } catch (err) {
      console.error("Change password error:", err);
    }
  }

  async function handleSaveAddress(e) {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/address/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: email,
          full_name: addrName,
          mobile: addrMobile,
          address_line: addrLine,
          city: addrCity,
          state: addrState,
          pincode: addrPincode
        })
      });
      const data = await res.json();
      showToast(data.message);
      setAddrName("");
      setAddrMobile("");
      setAddrLine("");
      setAddrCity("");
      setAddrState("");
      setAddrPincode("");
      fetchAddresses();
    } catch (err) {
      console.error("Save address error:", err);
    }
  }

  async function handleSavePayment(e) {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/payment/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: email,
          payment_type: paymentType,
          payment_value: paymentValue
        })
      });
      const data = await res.json();
      showToast(data.message);
      setPaymentType("");
      setPaymentValue("");
      fetchPayments();
    } catch (err) {
      console.error("Save payment error:", err);
    }
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    if (!reviewRating) {
      alert("Please select a rating.");
      return;
    }
    if (!reviewText.trim()) {
      alert("Please enter review text.");
      return;
    }
    try {
      const res = await fetch("http://localhost:5000/api/reviews/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: email,
          product_id: selectedProduct.id,
          product_name: selectedProduct.name,
          rating: reviewRating,
          review: reviewText
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast("Review submitted!");
        setReviewRating("");
        setReviewText("");
        fetchReviews(selectedProduct.id);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("Submit review error:", err);
    }
  }

  // --- UI Helpers ---

  const cats = ["All", "Electronics", "Fashion", "Footwear", "Accessories", "Bags"];
  
  let filteredProducts = [...products];
  if (categoryFilter !== "All") {
    filteredProducts = filteredProducts.filter((p) => (p.cat || p.category) === categoryFilter);
  }
  if (search) {
    filteredProducts = filteredProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.cat || p.category || "").toLowerCase().includes(search.toLowerCase())
    );
  }
  if (sortOption === "price-low") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortOption === "price-high") {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortOption === "name-asc") {
    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
  }

  const cartSubtotal = cart.reduce((a, item) => a + item.qty * item.price, 0);

  return (
    <div className="customer-dashboard">
      
      {/* Main Workspace Layout (Full Width, No Sidebar) */}
      <div className="customer-layout">
        <div className="customer-content">
          
          {/* TAB 1: SHOP PRODUCTS */}
          {activeTab === "shop" && !selectedProduct && (
            <div className="admin-table">
              <div className="table-header-controls">
                <h2>Explore Products</h2>
                
                <div className="table-filters-container">
                  <input
                    type="text"
                    placeholder="Search catalog..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="account-search-input"
                  />

                  <select
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value)}
                    className="filter-select"
                  >
                    <option value="">Sort By</option>
                    <option value="price-low">Price Low → High</option>
                    <option value="price-high">Price High → Low</option>
                    <option value="name-asc">Name A → Z</option>
                  </select>
                </div>
              </div>

              {/* Category Filter Chips */}
              <div className="filter-chips" style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
                {cats.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategoryFilter(c)}
                    className={`filter-chip ${categoryFilter === c ? "active" : ""}`}
                    style={{
                      padding: "8px 16px",
                      fontSize: "13px",
                      borderRadius: "20px",
                      border: "1px solid var(--customer-border)",
                      background: categoryFilter === c ? "var(--customer-primary-dark)" : "var(--customer-card-bg)",
                      color: categoryFilter === c ? "white" : "var(--customer-text-muted)",
                      fontWeight: "600",
                      cursor: "pointer",
                      textTransform: "capitalize",
                      transition: "var(--customer-transition)"
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Products Display Grid */}
              <div className="approval-cards-grid">
                {filteredProducts.length === 0 ? (
                  <div className="empty-state-card" style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px" }}>
                    <h3>No products found</h3>
                    <p>Try searching for a different keyword or category.</p>
                  </div>
                ) : (
                  filteredProducts.map((p) => {
                    const inCart = cart.some((i) => i.id === p.id);
                    return (
                      <div key={p.id} className="approval-card">
                        <div className="approval-card-img-wrapper" style={{ cursor: "pointer" }} onClick={() => setSelectedProduct(p)}>
                          <img src={p.image} alt={p.name} />
                          <span className="status-badge-floating approved" style={{ background: "var(--customer-primary)", color: "white" }}>
                            {p.cat || p.category}
                          </span>
                        </div>
                        <div className="approval-card-body">
                          <h3 style={{ cursor: "pointer" }} onClick={() => setSelectedProduct(p)}>{p.name}</h3>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "10px 0" }}>
                            <span style={{ fontSize: "18px", fontWeight: "700", color: "var(--customer-text)" }}>{fmt(p.price)}</span>
                            <span style={{ fontSize: "12px", color: "var(--customer-text-muted)" }}>Stock: {p.stock} units</span>
                          </div>

                          {/* Description preview */}
                          <p style={{ 
                            fontSize: "12px", 
                            color: "var(--customer-text-muted)", 
                            lineHeight: "1.4", 
                            margin: "10px 0",
                            display: "-webkit-box",
                            WebkitLineClamp: "2",
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            textOverflow: "ellipsis"
                          }}>
                            {p.description || "Premium quality product from verified merchants catalog."}
                          </p>
                          
                          <div className="approval-actions" style={{ marginTop: "10px" }}>
                            <button
                              onClick={() => {
                                addToCart(p);
                                showToast(`${p.name} added to cart!`);
                              }}
                              className={`action-btn approve ${inCart ? "added" : ""}`}
                              style={{ padding: "8px 12px" }}
                            >
                              {inCart ? "✓ In Cart" : "Add to Cart"}
                            </button>
                            <button
                              onClick={() => handleAddToWishlist(p)}
                              className="action-btn edit"
                              style={{ padding: "8px 12px" }}
                            >
                              ♥ Wishlist
                            </button>
                          </div>

                          {/* View Details Button */}
                          <button
                            onClick={() => handleViewDetails(p.id)}
                            className="action-btn edit"
                            style={{ width: "100%", marginTop: "12px", border: "1px solid var(--customer-primary)", color: "var(--customer-primary)", background: "transparent", display: "flex", justifyContent: "center", alignItems: "center" }}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* PRODUCT DETAILS VIEW */}
          {activeTab === "shop" && selectedProduct && (
            <div className="product-details-container">
              <button onClick={() => setSelectedProduct(null)} className="back-btn">
                ← Back to Products List
              </button>

              <div className="product-details-view-grid">
                
                {/* Left Side: Images & Sticky Actions */}
                <div className="gallery-section">
                  <div className="gallery-image-layout">
                    {/* Secondary thumbnails */}
                    <div className="thumbnail-list">
                      {[
                        selectedProduct.image,
                        selectedProduct.image,
                        selectedProduct.image,
                        selectedProduct.image
                      ].map((img, idx) => (
                        <button 
                          key={idx}
                          className={`thumbnail-img-btn ${activeImage === img ? "active" : ""}`}
                          onClick={() => setActiveImage(img)}
                        >
                          <img src={img} alt={`Angle ${idx + 1}`} />
                        </button>
                      ))}
                    </div>

                    {/* Main big preview */}
                    <div className="main-preview-container">
                      <img src={activeImage || selectedProduct.image} alt={selectedProduct.name} />
                    </div>
                  </div>

                  {/* Actions: Add to Cart & Buy Now */}
                  <div className="details-action-buttons">
                    <button
                      className="btn-add-cart"
                      onClick={() => {
                        addToCart(selectedProduct);
                        showToast(`${selectedProduct.name} added to cart!`);
                      }}
                    >
                      🛒 Add To Cart
                    </button>
                    <button
                      className="btn-buy-now"
                      onClick={() => {
                        const inCart = cart.some((i) => i.id === selectedProduct.id);
                        if (!inCart) {
                          addToCart(selectedProduct);
                        }
                        setPage("cart");
                      }}
                    >
                      ⚡ Buy Now
                    </button>
                  </div>
                </div>

                {/* Right Side: Flipkart Info Details */}
                <div className="info-section">
                  <div>
                    <span className="product-category-tag" style={{ color: "var(--customer-primary)", fontWeight: "700", textTransform: "uppercase", fontSize: "12px", letterSpacing: "1px" }}>
                      {selectedProduct.cat || selectedProduct.category}
                    </span>
                    <h1 style={{ marginTop: "6px" }}>{selectedProduct.name}</h1>
                  </div>

                  {/* Ratings Row Summary */}
                  <div className="rating-row-summary">
                    <span className="rating-pill-green">
                      4.5 ★
                    </span>
                    <span style={{ color: "var(--customer-text-muted)", fontWeight: "600" }}>
                      120 Ratings & {productReviews.length} Reviews
                    </span>
                  </div>

                  {/* Pricing Box */}
                  <div className="price-discount-box">
                    <span style={{ fontSize: "12px", color: "var(--customer-text-muted)", fontWeight: "600" }}>Special Price</span>
                    <div className="price-row">
                      <span className="final-price">{fmt(selectedProduct.price)}</span>
                      <span className="original-price">{fmt(Number(selectedProduct.price) + 1200)}</span>
                      <span className="discount-tag">25% off</span>
                    </div>
                  </div>

                  {/* Stock & Wishlist Row */}
                  <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                    <div>
                      <strong>Availability: </strong>
                      <span 
                        className={`status-badge-floating ${selectedProduct.stock > 0 ? "approved" : "rejected"}`} 
                        style={{ position: "static", display: "inline-block", padding: "4px 10px", fontSize: "12px" }}
                      >
                        {selectedProduct.stock > 0 ? `In Stock (${selectedProduct.stock} items left)` : "Out of stock"}
                      </span>
                    </div>

                    {/* Wishlist toggle */}
                    {(() => {
                      const inWishlist = wishlist.some((item) => Number(item.product_id) === Number(selectedProduct.id));
                      return (
                        <button
                          className={`action-btn ${inWishlist ? "reject" : "edit"}`}
                          style={{ padding: "6px 12px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px", cursor: "pointer" }}
                          onClick={() => {
                            if (inWishlist) {
                              const wishItem = wishlist.find((item) => Number(item.product_id) === Number(selectedProduct.id));
                              if (wishItem) handleRemoveFromWishlist(wishItem.id);
                            } else {
                              handleAddToWishlist(selectedProduct);
                            }
                          }}
                        >
                          {inWishlist ? "♥ Wishlisted" : "♡ Add to Wishlist"}
                        </button>
                      );
                    })()}
                  </div>

                  {/* Pincode checker */}
                  <div className="delivery-checker-box">
                    <strong style={{ fontSize: "14px", display: "block" }}>Delivery & Shipping Availability</strong>
                    <div className="pincode-input-wrapper">
                      <input 
                        type="text" 
                        placeholder="Enter 6-digit Pincode" 
                        value={pincode} 
                        onChange={(e) => setPincode(e.target.value)} 
                        className="pincode-input"
                      />
                      <button 
                        onClick={() => {
                          if (!/^\d{6}$/.test(pincode)) {
                            setDeliveryMessage("❌ Please enter a valid 6-digit pincode.");
                          } else {
                            setDeliveryMessage("✓ Available! Delivery in 2-3 Days. Free Shipping.");
                          }
                        }} 
                        className="pincode-btn"
                      >
                        Check
                      </button>
                    </div>
                    {deliveryMessage && (
                      <p style={{ margin: "10px 0 0 0", fontSize: "13px", fontWeight: "600", color: deliveryMessage.startsWith("❌") ? "var(--customer-danger)" : "var(--customer-success)" }}>
                        {deliveryMessage}
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <h3 style={{ borderBottom: "1px solid var(--customer-border)", paddingBottom: "8px", margin: "0 0 10px 0" }}>Product Description</h3>
                    <p style={{ color: "var(--customer-text-muted)", fontSize: "14px", lineHeight: "1.6", margin: 0 }}>
                      {selectedProduct.description || `Experience high-quality performance with this premium ${selectedProduct.name}. Carefully crafted and sourced to ensure full specifications compliance and durability.`}
                    </p>
                  </div>

                  {/* Specifications Table */}
                  <div>
                    <h3 style={{ borderBottom: "1px solid var(--customer-border)", paddingBottom: "8px", margin: "0 0 10px 0" }}>Specifications</h3>
                    <table className="specifications-table">
                      <tbody>
                        {(() => {
                          const c = (selectedProduct.cat || selectedProduct.category || "").toLowerCase();
                          let specs = [];
                          if (c.includes("electr")) {
                            specs = [
                              { name: "Brand", value: "Nexis Pro" },
                              { name: "Model Number", value: "NP-E890" },
                              { name: "Warranty", value: "1 Year Manufacturer Warranty" },
                              { name: "Power Source", value: "Battery / AC Adapter" },
                              { name: "Special Feature", value: "Smart Sync, Energy Efficient" }
                            ];
                          } else if (c.includes("bag")) {
                            specs = [
                              { name: "Material", value: "Genuine Leather / Ballistic Nylon" },
                              { name: "Capacity", value: "24 Liters" },
                              { name: "Water Resistant", value: "Yes" },
                              { name: "Dimensions", value: "46 cm x 32 cm x 15 cm" },
                              { name: "Warranty", value: "2 Year Domestic Warranty" }
                            ];
                          } else if (c.includes("foot")) {
                            specs = [
                              { name: "Sole Material", value: "EVA cushioned Rubber sole" },
                              { name: "Outer Material", value: "Mesh Knit / Synthetic Nubuck" },
                              { name: "Fastening Type", value: "Lace-Ups" },
                              { name: "Ankle Height", value: "Normal" },
                              { name: "Warranty", value: "3 Months Sole Warranty" }
                            ];
                          } else if (c.includes("fash")) {
                            specs = [
                              { name: "Fabric", value: "100% Premium Cotton Blend" },
                              { name: "Fit", value: "Slim Comfort Fit" },
                              { name: "Pattern", value: "Casual Solid" },
                              { name: "Sleeve Type", value: "Regular" },
                              { name: "Care Instructions", value: "Machine wash cold" }
                            ];
                          } else {
                            specs = [
                              { name: "Brand", value: "Apex Wear" },
                              { name: "Model Name", value: "Series 2026 Classic" },
                              { name: "Material", value: "Hypoallergenic Premium Composite" },
                              { name: "Pack Of", value: "1 Unit" },
                              { name: "Warranty", value: "6 Months Merchant Warranty" }
                            ];
                          }
                          return [
                            ...specs,
                            { name: "Seller Store", value: selectedProduct.seller_name || "Nexis Retail" },
                            { name: "Seller Contact", value: selectedProduct.seller_email || "seller@nexisretail.com" },
                            { name: "Stock Available", value: `${selectedProduct.stock || 0} Units` }
                          ].map((spec, sIdx) => (
                            <tr key={sIdx}>
                              <td className="spec-name">{spec.name}</td>
                              <td className="spec-value">{spec.value}</td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>

                  {/* Reviews Section */}
                  <div style={{ marginTop: "15px", borderTop: "1px solid var(--customer-border)", paddingTop: "20px" }}>
                    <h3>Ratings & Reviews</h3>
                    
                    {/* Visual Ratings Bar Summary */}
                    <div className="ratings-distribution-card">
                      <div style={{ textAlign: "center" }}>
                        <div className="avg-rating-big">4.5</div>
                        <div className="avg-stars">★★★★☆</div>
                        <span style={{ fontSize: "12px", color: "var(--customer-text-muted)" }}>120 Ratings</span>
                      </div>
                      <div className="distribution-bars">
                        {[
                          { star: 5, pct: 70 },
                          { star: 4, pct: 15 },
                          { star: 3, pct: 8 },
                          { star: 2, pct: 4 },
                          { star: 1, pct: 3 }
                        ].map((row) => (
                          <div key={row.star} className="bar-row">
                            <span style={{ width: "20px" }}>{row.star} ★</span>
                            <div className="bar-bg">
                              <div className="bar-fill" style={{ width: `${row.pct}%` }}></div>
                            </div>
                            <span style={{ width: "30px", textAlign: "right" }}>{row.pct}%</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Submit Review */}
                    <form onSubmit={handleSubmitReview} style={{ background: "#f9fafb", padding: "20px", borderRadius: "12px", margin: "20px 0", border: "1px solid var(--customer-border)" }}>
                      <h4 style={{ margin: "0 0 10px 0" }}>Write a Product Review</h4>
                      <div style={{ display: "flex", gap: "12px", margin: "10px 0" }}>
                        <select
                          value={reviewRating}
                          onChange={(e) => setReviewRating(e.target.value)}
                          className="filter-select"
                          required
                        >
                          <option value="">Select Star Rating</option>
                          <option value="5">5 - Excellent</option>
                          <option value="4">4 - Very Good</option>
                          <option value="3">3 - Good</option>
                          <option value="2">2 - Fair</option>
                          <option value="1">1 - Poor</option>
                        </select>
                      </div>
                      <textarea
                        placeholder="Write your product experience here..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        rows="3"
                        className="reject-textarea"
                        style={{ margin: "10px 0", background: "white" }}
                        required
                      />
                      <button type="submit" className="action-btn approve" style={{ padding: "8px 16px" }}>
                        Submit Review
                      </button>
                    </form>

                    {/* Previous Reviews list */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {productReviews.length === 0 ? (
                        <p style={{ color: "var(--customer-text-muted)", fontSize: "13px" }}>No reviews yet for this product. Be the first to leave one!</p>
                      ) : (
                        productReviews.map((item) => (
                          <div key={item.id} style={{ borderBottom: "1px solid #f3f4f6", paddingBottom: "12px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>
                              <span>{item.user_email.split("@")[0]}</span>
                              <span style={{ color: "var(--customer-warning)" }}>★ {item.rating} / 5</span>
                            </div>
                            <p style={{ fontSize: "13px", color: "var(--customer-text-muted)", margin: 0 }}>{item.review}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Related Products Section */}
                  {(() => {
                    const matched = products.filter((p) => (p.cat === selectedProduct.cat || p.category === selectedProduct.category) && p.id !== selectedProduct.id);
                    if (matched.length > 0) {
                      return (
                        <div className="related-products-section">
                          <h3>Similar Products</h3>
                          <div className="related-grid">
                            {matched.slice(0, 4).map((item) => (
                              <div 
                                key={item.id} 
                                className="related-card"
                                onClick={() => {
                                  handleViewDetails(item.id);
                                  window.scrollTo(0, 0);
                                }}
                              >
                                <div className="related-img-wrapper">
                                  <img src={item.image} alt={item.name} />
                                </div>
                                <div className="related-body">
                                  <h4>{item.name}</h4>
                                  <span className="related-price">{fmt(item.price)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SHOPPING CART */}
          {activeTab === "cart" && (
            <div className="admin-table">
              <h2>Your Shopping Cart</h2>
              
              {cart.length === 0 ? (
                <div className="empty-state-card" style={{ padding: "40px", textAlign: "center" }}>
                  <h3>Your cart is empty</h3>
                  <p>Check out our catalog to add some premium products.</p>
                  <button onClick={() => setPage("products")} className="action-btn approve" style={{ marginTop: "16px", padding: "10px 20px" }}>
                    Browse Products
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "20px" }}>
                    {cart.map((item) => (
                      <div key={item.id} className="list-item-row" style={{ padding: "16px", background: "white", borderRadius: "12px" }}>
                        <div className="list-item-left">
                          <img src={item.image} alt={item.name} className="list-item-avatar" style={{ width: "60px", height: "60px" }} />
                          <div>
                            <div className="list-item-title" style={{ fontSize: "16px", fontWeight: "700" }}>{item.name}</div>
                            <div className="list-item-subtitle" style={{ fontSize: "14px", color: "var(--customer-primary-dark)", fontWeight: "600" }}>{fmt(item.price)}</div>
                          </div>
                        </div>
                        
                        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                          {/* Qty controller */}
                          <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--customer-border)", borderRadius: "8px", overflow: "hidden" }}>
                            <button onClick={() => changeQty(item.id, -1)} style={{ border: "none", background: "#f3f4f6", padding: "6px 12px", cursor: "pointer", fontSize: "14px", fontWeight: "700" }}>-</button>
                            <span style={{ padding: "6px 16px", fontWeight: "700", fontSize: "14px" }}>{item.qty}</span>
                            <button onClick={() => changeQty(item.id, 1)} style={{ border: "none", background: "#f3f4f6", padding: "6px 12px", cursor: "pointer", fontSize: "14px", fontWeight: "700" }}>+</button>
                          </div>

                          <button onClick={() => removeFromCart(item.id)} className="action-btn delete" style={{ padding: "6px 12px" }}>
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary Card */}
                  <div style={{ marginTop: "24px", background: "white", padding: "20px", borderRadius: "12px", border: "1px solid var(--customer-border)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", margin: "8px 0", fontSize: "14px" }}>
                      <span>Subtotal</span>
                      <strong>{fmt(cartSubtotal)}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", margin: "8px 0", fontSize: "14px" }}>
                      <span>Shipping Fee</span>
                      <strong>{cartSubtotal > 999 ? "Free" : fmt(99)}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--customer-border)", paddingTop: "12px", marginTop: "12px", fontSize: "18px", fontWeight: "700" }}>
                      <span>Total Amount</span>
                      <span>{fmt(cartSubtotal + (cartSubtotal > 999 ? 0 : 99))}</span>
                    </div>
                    
                    <button onClick={handleCheckout} className="action-btn approve" style={{ width: "100%", marginTop: "20px", padding: "12px", fontSize: "15px" }}>
                      Proceed to Checkout &amp; Pay
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: MY ORDERS & TRACKING */}
          {activeTab === "orders" && !selectedOrder && (
            <div className="admin-table">
              <div className="table-header-controls">
                <h2>Purchase Order History</h2>
                <p>Track your orders, cancel pending dispatches, or buy again.</p>
              </div>

              <div className="seller-table-container">
                <table className="seller-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="table-empty-state">
                          <h3>No orders placed yet</h3>
                          <p>Go checkout the products catalog to make your first purchase.</p>
                        </td>
                      </tr>
                    ) : (
                      orders.map((o) => (
                        <tr key={o.id}>
                          <td style={{ fontWeight: "700" }}>ORD{o.id}</td>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <img src={o.product_image} alt={o.product_name} style={{ width: "32px", height: "32px", borderRadius: "4px", objectFit: "cover" }} />
                              <span style={{ fontWeight: "600" }}>{o.product_name}</span>
                            </div>
                          </td>
                          <td>{fmt(o.product_price)}</td>
                          <td style={{ fontWeight: "700" }}>{o.quantity}</td>
                          <td>
                            <span className={`status-badge-floating ${o.order_status.toLowerCase()}`} style={{ position: "static" }}>
                              {o.order_status}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div style={{ display: "inline-flex", gap: "8px" }}>
                              <button
                                onClick={() => setSelectedOrder(o)}
                                className="action-btn edit"
                                style={{ padding: "6px 12px", fontSize: "12px" }}
                              >
                                Track Order
                              </button>
                              
                              <button
                                onClick={() => {
                                  addToCart({
                                    id: o.product_id,
                                    name: o.product_name,
                                    price: Number(o.product_price),
                                    image: o.product_image,
                                    qty: 1
                                  });
                                  showToast(`${o.product_name} added to cart!`);
                                }}
                                className="action-btn approve"
                                style={{ padding: "6px 12px", fontSize: "12px" }}
                              >
                                Buy Again
                              </button>

                              {o.order_status !== "Cancelled" && o.order_status !== "Delivered" && (
                                <button
                                  onClick={() => handleCancelOrder(o.id)}
                                  className="action-btn reject"
                                  style={{ padding: "6px 12px", fontSize: "12px" }}
                                >
                                  Cancel
                                </button>
                              )}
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

          {/* DETAILED TRACKING TIMELINE VIEW */}
          {activeTab === "orders" && selectedOrder && (
            <div className="admin-table" style={{ background: "white", padding: "30px", borderRadius: "16px", border: "1px solid var(--customer-border)" }}>
              <button onClick={() => setSelectedOrder(null)} className="action-btn edit" style={{ marginBottom: "20px" }}>
                ← Back to Orders List
              </button>

              <h2>Track Order - ORD{selectedOrder.id}</h2>
              <div style={{ margin: "20px 0", padding: "20px", background: "#f9fafb", borderRadius: "12px", border: "1px solid var(--customer-border)" }}>
                <h3>{selectedOrder.product_name}</h3>
                <p>Status: <strong style={{ color: "var(--customer-primary-dark)" }}>{selectedOrder.order_status}</strong></p>
                <p style={{ fontSize: "13px", color: "var(--customer-text-muted)" }}>Quantity: {selectedOrder.quantity} • Value: {fmt(selectedOrder.product_price * selectedOrder.quantity)}</p>
              </div>

              {/* Timeline diagram */}
              <div className="tracking-timeline" style={{ margin: "40px 0", display: "flex", justifyContent: "space-between", position: "relative" }}>
                {["Placed", "Packed", "Shipped", "Out For Delivery", "Delivered"].map((step, idx) => {
                  const statuses = ["Pending", "Packed", "Shipped", "Out For Delivery", "Delivered"];
                  const currentIdx = statuses.indexOf(selectedOrder.order_status);
                  const isCompleted = idx <= currentIdx;
                  
                  return (
                    <div key={step} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, zIndex: 2 }}>
                      <div style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background: isCompleted ? "var(--customer-primary)" : "#e5e7eb",
                        color: isCompleted ? "white" : "var(--customer-text-muted)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "700",
                        marginBottom: "10px",
                        border: "3px solid white",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                      }}>
                        {isCompleted ? "✓" : idx + 1}
                      </div>
                      <span style={{ fontSize: "12px", fontWeight: "600", color: isCompleted ? "var(--customer-text)" : "var(--customer-text-muted)" }}>{step}</span>
                    </div>
                  );
                })}
                {/* Horizontal line connector */}
                <div style={{
                  position: "absolute",
                  top: "18px",
                  left: "10%",
                  right: "10%",
                  height: "3px",
                  background: "#e5e7eb",
                  zIndex: 1
                }}></div>
              </div>
            </div>
          )}

          {/* TAB 4: WISHLIST */}
          {activeTab === "wishlist" && (
            <div className="admin-table">
              <h2>My Saved Wishlist</h2>
              
              {wishlist.length === 0 ? (
                <div className="empty-state-card" style={{ padding: "40px", textAlign: "center" }}>
                  <h3>No products in wishlist</h3>
                  <p>Browse products and click the wishlist button to save premium listings.</p>
                </div>
              ) : (
                <div className="approval-cards-grid">
                  {wishlist.map((item) => (
                    <div key={item.id} className="approval-card">
                      <div className="approval-card-img-wrapper">
                        <img src={item.product_image} alt={item.product_name} />
                      </div>
                      <div className="approval-card-body">
                        <h3>{item.product_name}</h3>
                        <div style={{ fontSize: "18px", fontWeight: "700", color: "var(--customer-text)", margin: "10px 0" }}>{fmt(item.product_price)}</div>
                        
                        <div className="approval-actions">
                          <button
                            onClick={() => {
                              addToCart({
                                id: item.product_id,
                                name: item.product_name,
                                price: Number(item.product_price),
                                image: item.product_image,
                                qty: 1
                              });
                              showToast(`${item.product_name} added to cart!`);
                            }}
                            className="action-btn approve"
                          >
                            Add to Cart
                          </button>
                          <button
                            onClick={() => handleRemoveFromWishlist(item.id)}
                            className="action-btn reject"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: PROFILE LIST */}
          {activeTab === "profile" && (
            <div className="admin-table" style={{ background: "white", padding: "24px", borderRadius: "16px" }}>
              <div className="profile-header" style={{ marginBottom: "20px" }}>
                <h2>{profile.name}</h2>
                <p>Welcome to your account settings workspace.</p>
              </div>
              
              <div className="profile-section" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <h3 style={{ borderBottom: "1px solid var(--customer-border)", paddingBottom: "10px", marginBottom: "10px" }}>Account Settings</h3>
                <div className="profile-item-link" onClick={() => setPage("editprofile")} style={{ padding: "12px", background: "#f9fafb", borderRadius: "8px", cursor: "pointer", fontWeight: "600", display: "flex", justifyContent: "space-between" }}>
                  <span>Edit Profile Name</span> <span>→</span>
                </div>
                <div className="profile-item-link" onClick={() => setPage("changepassword")} style={{ padding: "12px", background: "#f9fafb", borderRadius: "8px", cursor: "pointer", fontWeight: "600", display: "flex", justifyContent: "space-between" }}>
                  <span>Change Security Password</span> <span>→</span>
                </div>
                <div className="profile-item-link" onClick={() => setPage("addresses")} style={{ padding: "12px", background: "#f9fafb", borderRadius: "8px", cursor: "pointer", fontWeight: "600", display: "flex", justifyContent: "space-between" }}>
                  <span>Manage Saved Checkout Addresses</span> <span>→</span>
                </div>
                <div className="profile-item-link" onClick={() => setPage("payments")} style={{ padding: "12px", background: "#f9fafb", borderRadius: "8px", cursor: "pointer", fontWeight: "600", display: "flex", justifyContent: "space-between" }}>
                  <span>Manage Payment Methods</span> <span>→</span>
                </div>
              </div>

              <button onClick={onLogout} className="action-btn reject" style={{ width: "100%", marginTop: "24px", padding: "12px" }}>
                Logout from Account
              </button>
            </div>
          )}

          {/* TAB: EDIT PROFILE */}
          {activeTab === "editprofile" && (
            <div className="seller-form" style={{ margin: "0 auto", background: "white" }}>
              <button onClick={() => setPage("profile")} className="action-btn edit" style={{ marginBottom: "20px" }}>
                ← Back to Profile Settings
              </button>
              <h2>Edit Profile</h2>
              <form onSubmit={handleSaveProfile}>
                <div className="form-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={profileNameInput}
                    onChange={(e) => setProfileNameInput(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Email Address (Disabled)</label>
                  <input type="email" value={profile.email} disabled />
                </div>
                <button type="submit" className="add-product-btn" style={{ marginTop: "10px" }}>
                  Save Profile Changes
                </button>
              </form>
            </div>
          )}

          {/* TAB: CHANGE PASSWORD */}
          {activeTab === "changepassword" && (
            <div className="seller-form" style={{ margin: "0 auto", background: "white" }}>
              <button onClick={() => setPage("profile")} className="action-btn edit" style={{ marginBottom: "20px" }}>
                ← Back to Profile Settings
              </button>
              <h2>Reset Password</h2>
              <form onSubmit={handleChangePassword}>
                <div className="form-grid-2">
                  <div className="form-field">
                    <label>New Password</label>
                    <input
                      type="password"
                      placeholder="Enter new password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>Confirm Password</label>
                    <input
                      type="password"
                      placeholder="Repeat new password"
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="add-product-btn">
                  Update Password
                </button>
              </form>
            </div>
          )}

          {/* TAB: ADDRESSES */}
          {activeTab === "addresses" && (
            <div className="seller-form" style={{ margin: "0 auto", background: "white" }}>
              <button onClick={() => setPage("profile")} className="action-btn edit" style={{ marginBottom: "20px" }}>
                ← Back to Profile Settings
              </button>
              <h2>Manage Saved Checkout Addresses</h2>
              
              <form onSubmit={handleSaveAddress} style={{ borderBottom: "1px solid var(--customer-border)", paddingBottom: "24px", marginBottom: "24px" }}>
                <h3>Add New Address</h3>
                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Recipient Name</label>
                    <input type="text" placeholder="e.g. John Doe" value={addrName} onChange={(e) => setAddrName(e.target.value)} required />
                  </div>
                  <div className="form-field">
                    <label>Mobile Number</label>
                    <input type="text" placeholder="10 Digit number" value={addrMobile} onChange={(e) => setAddrMobile(e.target.value)} required />
                  </div>
                </div>
                <div className="form-field" style={{ margin: "14px 0" }}>
                  <label>Address Details (Street / House / Building)</label>
                  <input type="text" placeholder="Flat No, Building Name, Street..." value={addrLine} onChange={(e) => setAddrLine(e.target.value)} required />
                </div>
                <div className="form-grid-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", margin: "14px 0" }}>
                  <div className="form-field">
                    <label>City</label>
                    <input type="text" placeholder="Hyderabad" value={addrCity} onChange={(e) => setAddrCity(e.target.value)} required />
                  </div>
                  <div className="form-field">
                    <label>State</label>
                    <input type="text" placeholder="Telangana" value={addrState} onChange={(e) => setAddrState(e.target.value)} required />
                  </div>
                  <div className="form-field">
                    <label>Pincode</label>
                    <input type="text" placeholder="500001" value={addrPincode} onChange={(e) => setAddrPincode(e.target.value)} required />
                  </div>
                </div>
                <button type="submit" className="add-product-btn">
                  Save Address
                </button>
              </form>

              <h3>Saved Addresses</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "16px", marginTop: "14px" }}>
                {addresses.length === 0 ? (
                  <p style={{ color: "var(--customer-text-muted)", fontSize: "13px" }}>No addresses saved yet.</p>
                ) : (
                  addresses.map((addr) => (
                    <div key={addr.id} style={{ border: "1px solid var(--customer-border)", padding: "16px", borderRadius: "12px", background: "#f9fafb" }}>
                      <strong style={{ display: "block", fontSize: "14px" }}>{addr.full_name}</strong>
                      <span style={{ display: "block", fontSize: "13px", color: "var(--customer-text-muted)", marginTop: "4px" }}>{addr.address_line}, {addr.city}, {addr.state} - {addr.pincode}</span>
                      <span style={{ display: "block", fontSize: "11px", color: "var(--customer-text-muted)", marginTop: "8px" }}>Mobile: {addr.mobile}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: PAYMENTS */}
          {activeTab === "payments" && (
            <div className="seller-form" style={{ margin: "0 auto", background: "white" }}>
              <button onClick={() => setPage("profile")} className="action-btn edit" style={{ marginBottom: "20px" }}>
                ← Back to Profile Settings
              </button>
              <h2>Manage Payment Methods</h2>
              
              <form onSubmit={handleSavePayment} style={{ borderBottom: "1px solid var(--customer-border)", paddingBottom: "24px", marginBottom: "24px" }}>
                <h3>Save Payout / Card Options</h3>
                <div className="form-grid-2">
                  <div className="form-field">
                    <label>Payment Method Type</label>
                    <select value={paymentType} onChange={(e) => setPaymentType(e.target.value)} required>
                      <option value="">Select Payment Method</option>
                      <option value="UPI">UPI ID</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Debit Card">Debit Card</option>
                      <option value="Net Banking">Net Banking</option>
                      <option value="Cash On Delivery">Cash On Delivery</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Identifier / Card details</label>
                    <input
                      type="text"
                      placeholder="e.g. john@ybl, 4390 **** ****"
                      value={paymentValue}
                      onChange={(e) => setPaymentValue(e.target.value)}
                      required={paymentType !== "Cash On Delivery"}
                      disabled={paymentType === "Cash On Delivery"}
                    />
                  </div>
                </div>
                <button type="submit" className="add-product-btn" style={{ marginTop: "14px" }}>
                  Save Payment Method
                </button>
              </form>

              <h3>Saved Payment Methods</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "16px", marginTop: "14px" }}>
                {payments.length === 0 ? (
                  <p style={{ color: "var(--customer-text-muted)", fontSize: "13px" }}>No payment methods saved yet.</p>
                ) : (
                  payments.map((pm) => (
                    <div key={pm.id} style={{ border: "1px solid var(--customer-border)", padding: "16px", borderRadius: "12px", background: "#f9fafb" }}>
                      <strong style={{ display: "block", fontSize: "14px" }}>{pm.payment_type}</strong>
                      <span style={{ display: "block", fontSize: "13px", color: "var(--customer-text-muted)", marginTop: "4px" }}>{pm.payment_value || "Cash clearance on delivery"}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: HELP & SUPPORT */}
          {activeTab === "help" && (
            <div className="admin-table">
              <h2>Help &amp; Customer Support</h2>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "20px" }}>
                <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid var(--customer-border)" }}>
                  <h3>Contact Customer Care</h3>
                  <div style={{ marginTop: "14px", fontSize: "14px" }}>
                    <p style={{ margin: "4px 0" }}>• Email: <strong>support@ecommerce.com</strong></p>
                    <p style={{ margin: "4px 0" }}>• Phone: <strong>+91 9876543210</strong></p>
                    <p style={{ margin: "4px 0" }}>• Office: <strong>Hyderabad, Telangana, India</strong></p>
                  </div>
                </div>

                <div style={{ background: "white", padding: "20px", borderRadius: "12px", border: "1px solid var(--customer-border)" }}>
                  <h3>Frequently Asked Questions</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "16px" }}>
                    <div>
                      <h4 style={{ margin: "0 0 6px 0" }}>How can I track my order?</h4>
                      <p style={{ margin: "0", color: "var(--customer-text-muted)", fontSize: "13px" }}>
                        Go to the "My Orders" tab and click the "Track Order" button for the respective order to view its status timeline.
                      </p>
                    </div>
                    <div>
                      <h4 style={{ margin: "0 0 6px 0" }}>How can I cancel an order?</h4>
                      <p style={{ margin: "0", color: "var(--customer-text-muted)", fontSize: "13px" }}>
                        If the order has not been dispatched yet (status is Placed or Packed), you can cancel it by clicking "Cancel" in the "My Orders" list.
                      </p>
                    </div>
                    <div>
                      <h4 style={{ margin: "0 0 6px 0" }}>Is there free shipping?</h4>
                      <p style={{ margin: "0", color: "var(--customer-text-muted)", fontSize: "13px" }}>
                        Yes! Free shipping is automatically applied on checkouts with a subtotal value exceeding ₹999.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
