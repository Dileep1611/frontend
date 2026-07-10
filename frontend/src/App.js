/* eslint-disable no-unused-vars */
import "./App.css";
import React,{ useState , useEffect} from "react";
import SellerPage from "./SellerPage";
import AdminPage from "./AdminPage";
import CustomerDashboard from "./CustomerDashboard";





function fmt(n) {
  return "₹" + (n || 0).toLocaleString("en-IN");
}

/* ─────────────────────────────────────────────
   NAVBAR
───────────────────────────────────────────── */
function Navbar({ page, setPage, cart, user, onLogout }) {
  const cartCount = cart.reduce((a, i) => a + i.qty, 0);

 

  return (
    <nav className="navbar">
      <div
  className="logo"
  onClick={() => setPage(user ? "products" : "home")}
>
  E-Commerce
</div>


      <ul className="nav-links">
  {(
    !user
      ? ["home"]
      : localStorage.getItem("role") === "admin"
      ? []
      : localStorage.getItem("role") === "seller"
      ? []
      : ["products", "profile", "orders", "wishlist"]
  ).map((p) => (
    <li
      key={p}
      className={page === p ? "active" : ""}
      onClick={() => setPage(p)}
    >
      {p.charAt(0).toUpperCase() + p.slice(1)}
    </li>
  ))}
</ul>

      <div className="nav-actions">
      {user &&
 localStorage.getItem("role") === "customer" && (
<>
  

  <button
    className="btn-icon"
    onClick={() => setPage("cart")}
  >
    Cart
    {cartCount > 0 && (
      <span className="badge">{cartCount}</span>
    )}
  </button>
</>
)}
       {user ? (
  <>
    <span className="welcome-user">
  Welcome, {user.split(" ")[0]}
</span>

    <button
      className="btn-primary logout-btn"
      onClick={onLogout}
    >
      Logout
    </button>
  </>
) : (
  <button
    className="btn-primary login-btn"
    onClick={() => setPage("login")}
  >
    Log in
  </button>
)}
      </div>
    </nav>
  );
}

/* ─────────────────────────────────────────────
   PRODUCT CARD
───────────────────────────────────────────── */
function ProductCard({
  product,
  cart,
  onAdd,
  setPage,
  setSelectedProduct
})  {

  const inCart = cart.some((i) => i.id === product.id);

  return (
    <div className="product-card">

      <div className="discount-badge">
        20% OFF
      </div>

      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
      />

      <div className="product-info">

        <span className="cat-tag">
          {product.cat}
        </span>

        <h3>{product.name}</h3>

        <div className="product-rating">
          <span className="rating-number">
            4.5 / 5 (120 Reviews)
          </span>
        </div>

        <div className="price-box">
          <span className="new-price">
            {fmt(product.price)}
          </span>

          <span className="old-price">
            {fmt(product.price + 1000)}
          </span>
        </div>

        {/* Product details/description preview */}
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
          {product.description || "Premium quality product from verified merchants catalog."}
        </p>

        <div style={{ fontSize: "11px", margin: "6px 0", color: product.stock > 0 ? "var(--customer-primary)" : "var(--customer-danger)", fontWeight: "600" }}>
          {product.stock > 0 ? `In Stock (${product.stock} items left)` : "Out of Stock"}
        </div>

        
        <button
          className={`add-btn ${inCart ? "added" : ""}`}
          onClick={() => onAdd(product)}
        >
          {inCart ? "✓ In Cart" : "Add To Cart"}
        </button>

        <button
          className="details-btn"
          onClick={() => {
  setSelectedProduct(product);
  setPage("productdetails");
}}
        >
          View Details
        </button>
      </div>
    </div>
  );
}
/* ─────────────────────────────────────────────
   HOME PAGE
───────────────────────────────────────────── */
function HomePage() {
  const [nlEmail, setNlEmail] = useState("");
  const [subMsg, setSubMsg] = useState("");

  function handleSubscribe() {
    if (!nlEmail) { setSubMsg("Please enter your email."); return; }
    setSubMsg(" Subscribed! Thanks for signing up.");
    setNlEmail("");
  }

 

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <h1>Discover premium products</h1>
          <p>
            Shop the latest trends and premium collections with secure shopping
             and fast delivery. Discover high-quality products across electronics,
             fashion, footwear, accessories, and more. Enjoy exclusive discounts,
             trusted brands, seamless checkout, and exceptional customer service,
             all designed to provide you with the best online shopping experience.
          </p>
       
        </div>
        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200"
            alt="Shopping"
          />
        </div>
      </section>
      {/* About Section */}
<section className="about-section">
  <div className="about-content">
    <h2>About Our Store</h2>
   <p className="about-para">
  Discover premium products from top brands with secure shopping,
  fast delivery, and excellent customer support. We offer a wide
  range of high-quality products including electronics, fashion,
  footwear, accessories, watches, and bags to meet every lifestyle
  need. Enjoy exclusive discounts, trusted brands, easy returns,
  secure payment options, and a seamless shopping experience.
  Our goal is to provide customers with the latest trends,
  exceptional value, and reliable service, making online shopping
  convenient, enjoyable, and hassle-free.
</p>
  </div>

  <div className="about-image">
    <img
      src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200"
      alt="About"
    />
  </div>
</section>

{/* Services Section */}
<section className="services-section">
  <div className="services-image">
    <img
      src="https://images.unsplash.com/photo-1556740749-887f6717d7e4?w=1200"
      alt="Services"
    />
  </div>

  <div className="services-content">
    <h2>Why Choose Us</h2>
    <p className="services-para">
  Enjoy easy returns, secure payments, exclusive offers,
  and a seamless online shopping experience. Our platform
  is designed to provide convenience, reliability, and
  customer satisfaction at every step. Shop confidently
  with trusted payment methods, fast order processing,
  regular discounts, and dedicated customer support.
  Whether you're looking for the latest electronics,
  fashion trends, or everyday essentials, we ensure a
  smooth and enjoyable shopping journey from browsing
  to delivery.
</p>
  </div>
</section>

{/* Delivery Section */}
<section className="delivery-section">
  <div className="delivery-content">
    <h2>Fast Delivery</h2>
    <p className="delivery-para">
  We provide fast, secure, and dependable delivery services
  to ensure your orders reach you on time and in perfect
  condition. Our efficient logistics system, real-time order
  tracking, and trusted shipping partners help us deliver
  products across the country with speed and reliability.
  Customer satisfaction is our priority, and we are committed
  to making every delivery convenient, safe, and stress-free.
</p>
  </div>

  <div className="delivery-image">
    <img
      src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200"
      alt="Delivery"
    />
  </div>
</section>
<section className="quality-section">
  <div className="quality-image">
    <img
      src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200"
      alt="Quality Products"
    />
  </div>

  <div className="quality-content">
    <h2>Premium Quality Products</h2>
    <p className="quality-para">
      We are committed to offering only high-quality products
      from trusted and renowned brands. Every item is carefully
      selected to meet our standards of durability, performance,
      and customer satisfaction. Whether you're shopping for
      electronics, fashion, accessories, or lifestyle products,
      you can trust us to deliver exceptional quality and value
      with every purchase.
    </p>
  </div>
</section>

      {/* Offer Banner */}
      <section className="offer-banner">
        <h2>Daily Savings on Top Products — Up to 50% Off</h2>
        <p>
          Don't miss our biggest sale of the season! Enjoy up to 50% off on
          selected products across all categories.
        </p>
      </section>


      {/* Newsletter */}
      <section className="newsletter">
        <h2>Subscribe To Our Newsletter</h2>
        <p>Get exclusive deals and updates delivered straight to your inbox.</p>
        <div className="newsletter-form">
          <input
            type="email"
            placeholder="Enter your email"
            value={nlEmail}
            onChange={(e) => setNlEmail(e.target.value)}
          />
          <button className="btn-primary" onClick={handleSubscribe}>
            Subscribe
          </button>
        </div>
        {subMsg && <p className="sub-msg">{subMsg}</p>}
      </section>
    </>
  );
}

/* ─────────────────────────────────────────────
   PRODUCTS PAGE
───────────────────────────────────────────── */
function ProductsPage({
  cart,
  onAdd,
  categoryFilter,
  setCategoryFilter,
  setPage,
  setSelectedProduct
}) {
  
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.log(err));
  }, []);

  const cats = ["All", "Electronics", "Fashion", "Footwear", "Accessories", "Bags"];
let filtered = [...products];

if (categoryFilter !== "All") {
  filtered = filtered.filter(
    (p) => p.cat === categoryFilter
  );
}

if (search) {
  filtered = filtered.filter(
    (p) =>
      (p?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (p?.cat || "").toLowerCase().includes(search.toLowerCase())
  );
}
  
  return (
    <section className="section">
      <div className="products-header">
  <h2>All Products</h2>
  <span>{filtered.length} Products Found</span>
</div>
      <div className="products-search">
  <input
    type="text"
    placeholder="Search products..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />

  <select className="sort-select">
    <option>Sort By</option>
    <option>Price Low → High</option>
    <option>Price High → Low</option>
    <option>Name A → Z</option>
  </select>
</div>

      <div className="filter-chips">
        {cats.map((c) => (
          <button
            key={c}
            className={`filter-chip ${categoryFilter === c ? "active" : ""}`}
            onClick={() => setCategoryFilter(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon"></span>
          <h3>No products found</h3>
          <p>Try a different search term or category.</p>
        </div>
      ) : (
        <div className="product-grid">
          {filtered.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              cart={cart}
              onAdd={onAdd}
              setPage={setPage}
              setSelectedProduct={setSelectedProduct}
/>
          ))}
        </div>
      )}
    </section>
  );
}


/* ─────────────────────────────────────────────
   CART PAGE
───────────────────────────────────────────── */
function CartPage({
  cart,
  onRemove,
  onChangeQty,
  setPage,
  user,
  setCart
}) {
  const subtotal = cart.reduce((a, i) => a + i.qty * i.price, 0);
  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

 

async function checkout() {
  try {
    

    if (!user) {
      setPage("login");
      return;
    }

    const email =
      localStorage.getItem("email");

    const response = await fetch(
      "http://localhost:5000/api/orders/place",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({
          user_email: email,
          orders: cart
        })
      }
    );

    const data =
  await response.json();

console.log(data);

if (data.success) {

  console.log("Checkout Success");

  setCart([]);

  localStorage.removeItem("cart");

  setPage("orders");

}else {

  console.log("Order Failed:", data);

}

  } catch (err) {
    console.log(err);
  }
}

  

  if (cart.length === 0) {
    return (
      <div className="page-inner">
        <div className="empty-state">
          <span className="empty-icon"></span>
          <h3>Your cart is empty</h3>
          <p>Add some products to get started.</p>
          <button className="btn-primary" style={{ marginTop: "20px" }} onClick={() => setPage("products")}>
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-inner">
      <h1>
        Shopping Cart{" "}
        <span className="sub-note">
          {cart.reduce((a, i) => a + i.qty, 0)} item(s)
        </span>
      </h1>

      {cart.map((item) => (
        <div className="cart-item" key={item.id}>
          <img src={item.image} alt={item.name} />
          <div className="cart-item-info">
            <h3>{item.name}</h3>
            <span className="cat-tag">{item.cat}</span>
            <div className="price">{fmt(item.price)}</div>
            <div className="qty-ctrl">
              <button onClick={() => onChangeQty(item.id, -1)}>−</button>
              <span>{item.qty}</span>
              <button onClick={() => onChangeQty(item.id, 1)}>+</button>
            </div>
          </div>
          <button className="cart-remove" onClick={() => onRemove(item.id)}>✕</button>
        </div>
      ))}

      <div className="cart-summary">
        <div className="summary-row">
          <span>Subtotal</span>
          <span>{fmt(subtotal)}</span>
        </div>
        <div className="summary-row">
          <span>Shipping</span>
          <span>{shipping === 0 ? "Free" : fmt(shipping)}</span>
        </div>
        {shipping > 0 && (
          <p className="free-shipping-note">
            Add {fmt(1000 - subtotal)} more for free shipping
          </p>
        )}
        <div className="summary-total">
          <span>Total</span>
          <span>{fmt(total)}</span>
        </div>
      </div>

      <button className="btn-primary checkout-btn" onClick={checkout}>
        Proceed to Checkout →
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────
   LOGIN PAGE
───────────────────────────────────────────── */
function LoginPage({ setPage, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

async function handleLogin() {
  setError("");

  if (!email || !password) {
    setError("Please fill in all fields.");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      }
    );

    const data = await response.json();
    console.log(data);

    if (data.success) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", data.name);
      localStorage.setItem("role", data.role);
      localStorage.setItem("email", email);

      onLogin(data.name, data.role);
}else {
      setError(data.message);
    }
  } catch (err) {
    setError("Server Error");
  }
}
  return (
    <div className="page-inner">
      <h1>Log In</h1>
      <div className="form-group">
        <label>Email</label>
        <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="form-group">
        <label>Password</label>
        <input type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <p className="form-footer">
  <button
    className="link-btn"
    onClick={() => setPage("verify")}
  >
    Forgot Password?
  </button>
</p>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button className="btn-primary" onClick={handleLogin}>Log In</button>
        <button className="btn-outline" onClick={() => setPage("home")}>← Back Home</button>
      </div>
      <p className="form-footer">
        New user?{" "}
        <button className="link-btn" onClick={() => setPage("register")}>
          Register here
        </button>
      </p>
    </div>
  );
}

/* ─────────────────────────────────────────────
   REGISTER PAGE
───────────────────────────────────────────── */
function RegisterPage({ setPage }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [error, setError] = useState("");

 async function handleRegister() {
  if (!name || !email || !pass || !pass2) {
    setError("Please fill in all fields.");
    return;
  }

  if (pass !== pass2) {
    setError("Passwords do not match.");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/register",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          password: pass
        })
      }
    );

    const data = await response.json();

    if (data.success) {
      alert("Registration Successful");
      setPage("login");
    } else {
      setError(data.message);
    }
  } catch (err) {
    setError("Server Error");
  }
}
  return (
    <div className="page-inner">
      <h1>Create Account</h1>
      <div className="form-group">
        <label>Full Name</label>
        <input type="text" placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="form-group">
        <label>Email</label>
        <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="form-group">
        <label>Password</label>
        <input type="password" placeholder="Create a password" value={pass} onChange={(e) => setPass(e.target.value)} />
      </div>
      <div className="form-group">
        <label>Confirm Password</label>
        <input type="password" placeholder="Repeat your password" value={pass2} onChange={(e) => setPass2(e.target.value)} />
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button className="btn-primary" onClick={handleRegister}>Create Account</button>
        <button className="btn-outline" onClick={() => setPage("login")}>← Back to Login</button>
      </div>
    </div>
  );
}
/*Email verification page*/
function VerifyEmailPage({ setPage }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");

  async function sendCode() {
  if (!email) {
    setMsg("Please enter your email");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/send-otp",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
      }
    );

    const data = await response.json();

   if (data.success) {
  localStorage.setItem("resetEmail", email);
  setMsg("OTP sent successfully. Check your email.");
} else {
      setMsg(data.message);
    }
  } catch (err) {
    setMsg("Server Error");
  }
}

 async function verifyCode() {
  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/verify-otp",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          otp: code
        })
      }
    );

    const data = await response.json();

    if (data.success) {
      setPage("forgot");
    } else {
      setMsg(data.message);
    }

  } catch (err) {
    setMsg("Server Error");
  }
}
  return (
    <div className="page-inner">
      <h1>Email Verification</h1>

      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <button
        className="btn-primary"
        onClick={sendCode}
      >
        Send Verification Code
      </button>

      <div
        className="form-group"
        style={{ marginTop: "20px" }}
      >
        <label>4 Digit Code</label>
        <input
          type="text"
          maxLength="4"
          placeholder="Enter code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </div>

      {msg && (
        <p className="sub-msg">
          {msg}
        </p>
      )}

      <div className="form-actions">
        <button
          className="btn-primary"
          onClick={verifyCode}
        >
          Verify
        </button>

        <button
          className="btn-outline"
          onClick={() => setPage("login")}
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}
/* ─────────────────────────────────────────────
   FORGOT PASSWORD PAGE
───────────────────────────────────────────── */
function ForgotPasswordPage({ setPage }) {
  const [email, setEmail] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [msg, setMsg] = useState("");

async function handleReset() {
  if (!email || !newPass || !confirmPass) {
    setMsg("Please fill all fields");
    return;
  }

  if (newPass !== confirmPass) {
    setMsg("Passwords do not match");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/reset-password",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password: newPass
        })
      }
    );

    const data = await response.json();
    

    if (data.success) {
      setMsg("Password reset successful!");

      setTimeout(() => {
        setPage("login");
      }, 2000);
    } else {
      setMsg(data.message);
    }

  } catch (err) {
    setMsg("Server Error");
  }
}
  return (
    <div className="page-inner">
      <h1>Reset Password</h1>

      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>New Password</label>
        <input
          type="password"
          placeholder="New password"
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Confirm Password</label>
        <input
          type="password"
          placeholder="Confirm password"
          value={confirmPass}
          onChange={(e) => setConfirmPass(e.target.value)}
        />
      </div>

      {msg && <p className="sub-msg">{msg}</p>}

      <div className="form-actions">
        <button className="btn-primary" onClick={handleReset}>
          Reset Password
        </button>

        <button
          className="btn-outline"
          onClick={() => setPage("login")}
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}




/* ─────────────────────────────────────────────
   FOOTER
───────────────────────────────────────────── */
function Footer({ setPage, user }) {
  return (
    <footer>
      <div className="footer-grid">
        <div className="footer-section">
          <h3> E-Commerce</h3>
          <p>Your trusted online shopping destination for electronics, fashion, footwear, and more.</p>
        </div>
        <div className="footer-section">
          <h3>Quick Links</h3>
          {(user ? ["products"] : ["home"]).map((p) => (
            <p key={p} onClick={() => setPage(p)}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </p>
          ))}
        </div>
        <div className="footer-section">
          <h3>Customer Service</h3>
          <p>Help Center</p>
          <p>Returns &amp; Refunds</p>
          <p>Shipping Information</p>
          <p>Track Your Order</p>
        </div>
        <div className="footer-section">
          <h3>Contact Us</h3>
          <p> support@ecommerce.com</p>
          <p> +91 9876543210</p>
          <p> Hyderabad, India</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 E-Commerce. All Rights Reserved.</p>
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────────
   TOAST
───────────────────────────────────────────── */
function Toast({ message }) {
  if (!message) return null;
  return <div className="toast show">{message}</div>;
}
/*Admin and seller pages*/
// Standalone SellerPage is imported from ./SellerPage.js
function ProfilePage({ setPage, onLogout }) {
  return (
    <div className="profile-page">

      <div className="profile-header">
        

        <div>
          <h2>{localStorage.getItem("user")}</h2>
          <p>Welcome to your account</p>
        </div>
      </div>

      <div className="profile-section">
        <h2>Account Settings</h2>

<div
  className="profile-item"
  onClick={() => setPage("editprofile")}
>
  Edit Profile
</div>

<div
  className="profile-item"
  onClick={() => setPage("changepassword")}
>
  Change Password
</div>

<div
  className="profile-item"
  onClick={() => setPage("addresses")}
>
  Saved Addresses
</div>

<div
  className="profile-item"
  onClick={() => setPage("payments")}
>
  Payment Methods
</div>

<div
  className="profile-item"
  onClick={() => setPage("notifications")}
>
  Notification Settings
</div>
<div
  className="profile-item"
  onClick={() => setPage("help")}
>
  Help Center
</div>
<div
  className="profile-item"
  onClick={() => setPage("contact")}
>
  Contact Us
</div>
<div
  className="profile-item"
  onClick={() => setPage("faq")}
>
  FAQs
</div>
</div>




      <div className="profile-section">
        <h2>My Activity</h2>

        <div
          className="profile-item"
          onClick={() => setPage("orders")}
        >
          My Orders
        </div>

        <div
          className="profile-item"
          onClick={() => setPage("wishlist")}
        >
          Wishlist
        </div>
      </div>

      <div className="profile-section">
        <h2>Support</h2>

        <div className="profile-item">
          Help Center
        </div>

        <div className="profile-item">
          Contact Us
        </div>

        <div className="profile-item">
          FAQs
        </div>
      </div>

      <button
        className="profile-logout"
        onClick={onLogout}
      >
        Logout
      </button>

    </div>
  );
}



function OrdersPage({
  setPage,
  setSelectedOrder,
  onAdd,
  showToast
}) {
  const [orders, setOrders] = useState([]);

  

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {

    const email =
      localStorage.getItem("email");

    const response = await fetch(
      `http://localhost:5000/api/orders/${email}`
    );

    const data =
      await response.json();

    setOrders(data);
  }
  async function cancelOrder(id) {

  const response = await fetch(
    `http://localhost:5000/api/orders/cancel/${id}`,
    {
      method: "PUT"
    }
  );

  const data = await response.json();

  alert(data.message);

  fetchOrders();
 }

  return (
    <div className="orders-page">

      <div className="dashboard-header">
        <h1>My Orders</h1>
        <p>
          Track and manage your purchases
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <h2>No Orders Yet</h2>
          <p>
            Your purchased products
            will appear here.
          </p>
        </div>
      ) : (
        <div className="orders-grid">

          {orders.map((item) => (

            <div
              className="order-card"
              key={item.id}
            >

              <img
                src={item.product_image}
                alt={item.product_name}
                className="order-image"
              />

              <div className="order-info">

                <h3>
                  {item.product_name}
                </h3>

                <p>
                  <strong>Price:</strong>
                  {" "}
                  {fmt(item.product_price)}
                </p>

                <p>
                  <strong>Quantity:</strong>
                  {" "}
                  {item.quantity}
                </p>

                <p>
                  <strong>Order ID:</strong>
                  {" "}
                  ORD{item.id}
                </p>
                  <p
  className={`order-status ${item.order_status.toLowerCase()}`}
>
  {item.order_status}
</p>

                <div
                  className="order-buttons"
                >

                  <button
                    className="btn-primary"
                     onClick={() => {
                     setSelectedOrder(item);
                     setPage("trackorder");
                    }}
                    >
                      Track Order
                  </button>

  <button
  className="btn-icon"
  onClick={() => {
    onAdd({
      id: item.product_id,
      name: item.product_name,
      price: item.product_price,
      image: item.product_image,
      qty: 1
    });

    showToast(
      `${item.product_name} added to cart`
    );
  }}
>
  Buy Again
</button>

{item.order_status !== "Cancelled" &&
 item.order_status !== "Delivered" && (

  <button
    className="btn-danger"
    onClick={() => {

  const confirmCancel =
    window.confirm(
      "Are you sure you want to cancel this order?"
    );

  if (confirmCancel) {
    cancelOrder(item.id);
  }

}}
  >
    Cancel Order
  </button>

)}

                </div>

              </div>

            </div>

          ))}

        </div>
      )}

    </div>
  );
}
function TrackOrderPage({ selectedOrder }) {

  if (!selectedOrder) {
    return (
      <div className="page-inner">
        <h2>No Order Selected</h2>
      </div>
    );
  }

  return (
    <div className="page-inner">

      <h1>Track Order</h1>

      <div className="track-card">

        <h2>{selectedOrder.product_name}</h2>

        <p>
          Order ID: ORD{selectedOrder.id}
        </p>

        <p>
          Current Status:
          <strong>
            {" "}
            {selectedOrder.order_status}
          </strong>
        </p>

        <div className="tracking-timeline">

          <div> Order Placed</div>

          <div>
            {["Packed","Shipped","Out For Delivery","Delivered"]
              .includes(selectedOrder.order_status)
              ? " Packed"
              : " Packed"}
          </div>

          <div>
            {["Shipped","Out For Delivery","Delivered"]
              .includes(selectedOrder.order_status)
              ? " Shipped"
              : " Shipped"}
          </div>

          <div>
            {["Out For Delivery","Delivered"]
              .includes(selectedOrder.order_status)
              ? " Out For Delivery"
              : " Out For Delivery"}
          </div>

          <div>
            {selectedOrder.order_status === "Delivered"
              ? " Delivered"
              : " Delivered"}
          </div>

        </div>

      </div>

    </div>
  );
}
function WishlistPage() {

  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    fetchWishlist();
  }, []);

  async function fetchWishlist() {

    const email =
      localStorage.getItem("email");

    const response = await fetch(
      `http://localhost:5000/api/wishlist/${email}`
    );

    const data = await response.json();

    setWishlist(data);
  }

  async function removeWishlist(id) {

    await fetch(
      `http://localhost:5000/api/wishlist/${id}`,
      {
        method: "DELETE"
      }
    );

    setWishlist(
      wishlist.filter(
        (item) => item.id !== id
      )
    );
  }

  return (
    <div className="page-inner">

      <h1>My Wishlist</h1>

      {wishlist.length === 0 ? (

        <p>No products in wishlist.</p>

      ) : (

        <div className="product-grid">

          {wishlist.map((item) => (

            <div
              className="product-card"
              key={item.id}
            >

              <img
                src={item.product_image}
                alt={item.product_name}
              />

              <div className="product-info">

                <h3>
                  {item.product_name}
                </h3>

                <div className="price">
                  {fmt(item.product_price)}
                </div>

                <button
                  className="btn-icon"
                  onClick={() =>
                    removeWishlist(item.id)
                  }
                >
                  Remove
                </button>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}
function EditProfilePage() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {

    const userEmail =
      localStorage.getItem("email");

    const response = await fetch(
      `http://localhost:5000/api/auth/profile/${userEmail}`
    );

    const data = await response.json();

    setName(data.name);
    setEmail(data.email);
  }

  async function saveProfile() {

    const response = await fetch(
      "http://localhost:5000/api/auth/profile/update",
      {
        method: "PUT",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({
          email,
          name
        })
      }
    );

    const data = await response.json();

   if (data.success) {
  localStorage.setItem("user", name);
  alert(data.message);
} 
  }

  return (
    <div className="page-inner">

      <h1>Edit Profile</h1>

      <div className="profile-form">

        <label>Name</label>

        <input
          type="text"
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
        />

        <label>Email</label>

        <input
          type="email"
          value={email}
          disabled
        />

        <button
          className="btn-primary"
          onClick={saveProfile}
        >
          Save Changes
        </button>

      </div>

    </div>
  );
}

function ChangePasswordPage() {

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function updatePassword() {

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const email =
      localStorage.getItem("email");

    const response = await fetch(
      "http://localhost:5000/api/auth/reset-password",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      }
    );

    const data =
      await response.json();

    alert(data.message);
  }

  return (
    <div className="page-inner">

      <div className="profile-form">

        <h1>Change Password</h1>

        <label>New Password</label>

        <input
          type="password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        <label>Confirm Password</label>

        <input
          type="password"
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(e.target.value)
          }
        />

        <button
          className="btn-primary"
          onClick={updatePassword}
        >
          Update Password
        </button>

      </div>

    </div>
  );
}

function AddressPage() {

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [addresses, setAddresses] = useState([]);

  useEffect(() => {
  fetchAddresses();
}, []);

async function saveAddress() {

  const email =
    localStorage.getItem("email");

  const response = await fetch(
    "http://localhost:5000/api/address/add",
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json"
      },
      body: JSON.stringify({
        user_email: email,
        full_name: fullName,
        mobile,
        address_line: address,
        city,
        state,
        pincode
      })
    }
  );

  const data =
    await response.json();

  alert(data.message);

  fetchAddresses();
}

async function fetchAddresses() {

  const email =
    localStorage.getItem("email");

  const response = await fetch(
    `http://localhost:5000/api/address/${email}`
  );

  const data =
    await response.json();

  setAddresses(data);
}

  return (
    <div className="page-inner">

      <div className="profile-form">

        <h1>Saved Addresses</h1>

        <label>Full Name</label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />

        <label>Mobile Number</label>
        <input
          type="text"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />

        <label>Address</label>
        <textarea
          className="address-textarea"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <label>City</label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />

        <label>State</label>
        <input
          type="text"
          value={state}
          onChange={(e) => setState(e.target.value)}
        />

        <label>Pincode</label>
        <input
          type="text"
          value={pincode}
          onChange={(e) => setPincode(e.target.value)}
        />

  <button
  className="btn-primary"
  onClick={saveAddress}
>
  Save Address
</button>

</div>

<div className="saved-addresses">

  <h2>Saved Addresses</h2>

  {addresses.map((item) => (

    <div
      key={item.id}
      className="address-card"
    >

      <h3>{item.full_name}</h3>

      <p>{item.mobile}</p>

      <p>{item.address_line}</p>

      <p>
        {item.city}, {item.state}
      </p>

      <p>{item.pincode}</p>

    </div>

  ))}

</div>

</div>
);
}

function PaymentPage() {

  const [paymentType, setPaymentType] = useState("");
  const [paymentValue, setPaymentValue] = useState("");
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetchPayments();
  }, []);

  async function savePayment() {

    const email =
      localStorage.getItem("email");

    const response = await fetch(
      "http://localhost:5000/api/payment/add",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({
          user_email: email,
          payment_type: paymentType,
          payment_value: paymentValue
        })
      }
    );

    const data =
      await response.json();

    alert(data.message);

    fetchPayments();
  }

  async function fetchPayments() {

    const email =
      localStorage.getItem("email");

    const response = await fetch(
      `http://localhost:5000/api/payment/${email}`
    );

    const data =
      await response.json();

    setPayments(data);
  }

  return (
    <div className="page-inner">

      <div className="profile-form">

        <h1>Payment Methods</h1>

        
        <select
  value={paymentType}
  onChange={(e) =>
    setPaymentType(e.target.value)
  }
>
  <option value="">
    Select Payment Method
  </option>

  <option value="UPI">
    UPI
  </option>

  <option value="Credit Card">
    Credit Card
  </option>

  <option value="Debit Card">
    Debit Card
  </option>

  <option value="Net Banking">
    Net Banking
  </option>

  <option value="Cash On Delivery">
    Cash On Delivery
  </option>

</select> <br/><br/>

{paymentType === "UPI" && (
  <input
    type="text"
    placeholder="Enter UPI ID"
    value={paymentValue}
    onChange={(e) => setPaymentValue(e.target.value)}
  />
)}

{paymentType === "Credit Card" && (
  <>
    <input
      type="text"
      placeholder="Card Number"
      value={paymentValue}
      onChange={(e) => setPaymentValue(e.target.value)}
    /><br/><br/>

    <input
      type="text"
      placeholder="Card Holder Name"
    />
    <br/><br/>

    <input
      type="text"
      placeholder="MM/YY"
    />
    <br/><br/>

    <input
      type="password"
      placeholder="CVV"
    />
  </>
)}

{paymentType === "Debit Card" && (
  <>
    <input
      type="text"
      placeholder="Card Number"
      value={paymentValue}
      onChange={(e) => setPaymentValue(e.target.value)}
    /><br/><br/>

    <input
      type="text"
      placeholder="Card Holder Name"
    /><br/><br/>

    <input
      type="text"
      placeholder="MM/YY"
    /><br/><br/>

    <input
      type="password"
      placeholder="CVV"
    />
  </>
)}

{paymentType === "Net Banking" && (
  <>
    <input
      type="text"
      placeholder="Bank Name"
      value={paymentValue}
      onChange={(e) => setPaymentValue(e.target.value)}
    />

    <input
      type="text"
      placeholder="Account Number"
    />
  </>
)}

{paymentType === "Cash On Delivery" && (
  <p className="payment-note">
    Cash will be collected when the order is delivered.
  </p>
)}

        <button
          className="btn-primary"
          onClick={savePayment}
        >
          Save Payment Method
        </button>

      </div>

      <div className="saved-addresses">

        <h2>Saved Payment Methods</h2>

        {payments.map((item) => (

          <div
            key={item.id}
            className="address-card"
          >

            <h3>
              {item.payment_type}
            </h3>

            <p>
              {item.payment_value}
            </p>

          </div>

        ))}

      </div>

    </div>
  );
}
function NotificationPage() {

  const notifications = [
    {
      title: "Order Placed",
      message: "Your order has been placed successfully."
    },
    {
      title: "Order Shipped",
      message: "Your order is on the way."
    },
    {
      title: "Profile Updated",
      message: "Your profile was updated successfully."
    }
  ];

  return (
    <div className="page-inner">

      <h1>Notifications</h1>

      <div className="notification-list">

        {notifications.map((item, index) => (

          <div
            key={index}
            className="notification-card"
          >

            <h3>{item.title}</h3>

            <p>{item.message}</p>

          </div>

        ))}

      </div>

    </div>
  );
}

function HelpPage() {
  return (
    <div className="page-inner">
      <h1>Help Center</h1>

      <div className="profile-form">
        <h3>Need Assistance?</h3>

        <p>• Track your orders</p>
        <p>• Manage your account</p>
        <p>• Update addresses</p>
        <p>• Manage payment methods</p>
        <p>• Cancel orders</p>
        <p>• Contact customer support</p>
      </div>
    </div>
  );
}

function ContactPage() {
  return (
    <div className="page-inner">

      <div className="profile-form">

        <h1>Contact Us</h1>

        <p>Email: support@ecommerce.com</p>

        <p>Phone: +91 9876543210</p>

        <p>
          Address:
          Hyderabad, Telangana, India
        </p>

      </div>

    </div>
  );
}

function FAQPage() {
  return (
    <div className="page-inner">

      <div className="profile-form">

        <h1>Frequently Asked Questions</h1>

        <h3>How can I track my order?</h3>
        <p>
          Go to My Orders and click
          Track Order.
        </p>

        <h3>How can I cancel an order?</h3>
        <p>
          Open My Orders and click
          Cancel Order.
        </p>

        <h3>How can I change my password?</h3>
        <p>
          Go to Profile → Change Password.
        </p>

      </div>

    </div>
  );
}
/*product details page*/

function ProductDetailsPage({
  product,
  wishlist,
  setWishlist,
  showToast,
  onAdd
}){
   const [addedWishlist, setAddedWishlist] = useState(false);
   const [rating, setRating] = useState("");
   const [review, setReview] = useState("");
   const [reviews, setReviews] = useState([]);
   useEffect(() => {
  if (product) {
    fetchReviews();
  }

// eslint-disable-next-line react-hooks/exhaustive-deps
}, [product]);

  if (!product) {
    return (
      <div className="page-inner">
        <h2>No Product Selected</h2>
      </div>
    );
  }
  async function addToWishlist() {
  try {

    const email = localStorage.getItem("email");

    const response = await fetch(
      "http://localhost:5000/api/wishlist/add",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_email: email,
          product_id: product.id,
          product_name: product.name,
          product_price: product.price,
          product_image: product.image
        })
      }
    );

    const data = await response.json();

    if (data.success) {
      setAddedWishlist(true);

      showToast(
        `${product.name} added to wishlist!`
      );
    }

  } catch (err) {
    console.log(err);
  }
}
async function fetchReviews() {

  const response = await fetch(
    `http://localhost:5000/api/reviews/${product.id}`
  );

  const data = await response.json();

  setReviews(data);
}

async function submitReview() {

  if (!rating) {
    alert("Please select a rating");
    return;
  }

  if (!review.trim()) {
    alert("Please enter a review");
    return;
  }

  try {

    const email = localStorage.getItem("email");

    const response = await fetch(
      "http://localhost:5000/api/reviews/add",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          user_email: email,
          product_id: product.id,
          product_name: product.name,
          rating,
          review
        })
      }
    );

    const data = await response.json();

    console.log(data);

    if (data.success) {
      showToast("Review Added Successfully");

      setRating("");
      setReview("");

      fetchReviews();
    } else {
      alert(data.message);
    }

  } catch (err) {
    console.log(err);
    alert("Failed to submit review");
  }
}

  return (
    <div className="page-inner">

      <div className="product-details">

        <div className="product-details-image">
          <img
            src={product.image}
            alt={product.name}
          />
        </div>

        <div className="product-details-info">

          <h1>{product.name}</h1>

          <p className="product-rating">
            4.5 / 5 (120 Reviews)
          </p>

          <h2>{fmt(product.price)}</h2>

          <p>
            High quality {product.name} from the
            {product.cat} category.
          </p>

          <div className="product-actions">

  <button
  className="btn-primary"
  onClick={() => {
    onAdd(product);
    showToast(`${product.name} added to cart!`);
  }}
>
  Add To Cart
</button>
<button
  className={`btn-icon ${addedWishlist ? "added" : ""}`}
  onClick={addToWishlist}
>
  {addedWishlist
    ? "✓ Added To Wishlist"
    : "Add To Wishlist"}
</button>

</div>

        </div>

      </div>

      <div className="review-section">

        <h2>Customer Reviews</h2>

        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
        >
          <option value="">Select Rating</option>
          <option value="5">5</option>
          <option value="4">4</option>
          <option value="3">3</option>
          <option value="2">2</option>
          <option value="1">1</option>
        </select>

        <textarea
          className="review-textarea"
          placeholder="Write your review..."
          value={review}
          onChange={(e) => setReview(e.target.value)}
        />

       <button
  className="btn-primary"
  onClick={submitReview}
>
  Submit Review
</button>
<div className="reviews-list">

  <h3>Previous Reviews</h3>

  {reviews.map((item) => (

    <div
      key={item.id}
      className="review-card"
    >

      <p>
  <strong>Rating:</strong> {item.rating}/5
</p>

      <p>{item.review}</p>

    </div>

  ))}

</div>
        

      </div>


    </div>
  );
}
/* ─────────────────────────────────────────────
   APP (ROOT)
───────────────────────────────────────────── */
function App() {
  const [page, setPage] = useState("home");
  
  const [, setCategoryFilter] = useState("All");
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  
 
  const [selectedOrder, setSelectedOrder] =
  useState(null);
  const [cart, setCart] = useState(() => {
  const savedCart = localStorage.getItem("cart");

  return savedCart
    ? JSON.parse(savedCart)
    : [];
});
  


useEffect(() => {
  localStorage.setItem(
    "cart",
    JSON.stringify(cart)
  );
}, [cart]);
  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }
  useEffect(() => {
  const savedUser = localStorage.getItem("user");
  const savedRole = localStorage.getItem("role");
  const savedPage = localStorage.getItem("page");

  if (savedUser) {
    setUser(savedUser);

    if (savedRole === "admin") {
      setPage(savedPage || "admin");
    } else if (savedRole === "seller") {
      setPage(savedPage || "seller");
    } else {
      setPage(savedPage || "products");
    }
  } else {
    setPage("home");
  }
}, []);

  function changePage(p) {
  if ((p === "products" || p === "cart") && !user) {
    setPage("login");
    return;
  }

  localStorage.setItem("page", p);

  setPage(p);
  window.scrollTo(0, 0);
}

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev.map((i) => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`${product.name} added to cart!`);
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }

  function changeQty(id, delta) {
    setCart((prev) =>
      prev
        .map((i) => i.id === id ? { ...i, qty: i.qty + delta } : i)
        .filter((i) => i.qty > 0)
    );
  }

  function login(name, role) {
  setUser(name);

  if (role === "admin") {
  localStorage.setItem("page", "admin");
  setPage("admin");
}
else if (role === "seller") {
  localStorage.setItem("page", "seller");
  setPage("seller");
}
else {
  localStorage.setItem("page", "products");
  setPage("products");
}

  showToast(`Welcome, ${name}!`);
}

  function logout() {
  setUser(null);

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");
  localStorage.removeItem("page");

  setPage("home");
  showToast("Logged out successfully.");
}
const showFooter = [
  "home",
  "products",
  "admin",
  "seller",
  "profile",
  "orders",
  "wishlist"
].includes(page); 

  return (
    <div className="app">
     <Navbar
      page={page}
      setPage={changePage}
      cart={cart}
      user={user}
      onLogout={logout}
/>



     

      <main>

    
{page === "admin" && (
  <AdminPage />
)}

{page === "seller" && (
  <SellerPage />
)}
        {page === "home" && (
          <HomePage
            cart={cart}
            onAdd={addToCart}
            setPage={changePage}
            setCategoryFilter={setCategoryFilter}
          />
        )}
        {["products", "profile", "orders", "trackorder", "wishlist", "editprofile", "changepassword", "addresses", "payments", "notifications", "help", "contact", "faq", "cart", "productdetails"].includes(page) && user && (
          <CustomerDashboard
            user={user}
            onLogout={logout}
            cart={cart}
            setCart={setCart}
            addToCart={addToCart}
            removeFromCart={removeFromCart}
            changeQty={changeQty}
            showToast={showToast}
            setPage={changePage}
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
            selectedOrder={selectedOrder}
            setSelectedOrder={setSelectedOrder}
            initialTab={
              page === "products" ? "shop" :
              page === "productdetails" ? "shop" :
              page === "profile" ? "profile" :
              page === "orders" ? "orders" :
              page === "trackorder" ? "orders" :
              page === "wishlist" ? "wishlist" :
              page === "cart" ? "cart" :
              page === "editprofile" ? "editprofile" :
              page === "changepassword" ? "changepassword" :
              page === "addresses" ? "addresses" :
              page === "payments" ? "payments" :
              page === "help" || page === "faq" || page === "contact" ? "help" :
              "profile"
            }
          />
        )}
        {page === "login" && <LoginPage setPage={changePage} onLogin={login} />}
        {page === "register" && <RegisterPage setPage={changePage}  />}
        {page === "verify" && (
        <VerifyEmailPage
        setPage={changePage}
        />
        )}
        {page === "forgot" && (
        <ForgotPasswordPage
          setPage={changePage}
        />
        
        )}
      </main>
      {showFooter && (
  <Footer
    setPage={changePage}
    user={user}
  />
)}


      <Toast message={toast} />
    </div>
  );
}

export default App;
