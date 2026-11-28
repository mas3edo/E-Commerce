import React, { useContext, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CartContext } from "./cartcontext";

const BRAND = "#DB4444";
const COUPONS = { SAVE10: 0.1, WELCOME15: 0.15 };

function luhnValid(num) {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i], 10);
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

function formatCardNumber(value) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return digits.slice(0, 2) + "/" + digits.slice(2);
}

function Checkout() {
  const { cartItems, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [billing, setBilling] = useState({
    firstName: "",
    company: "",
    street: "",
    apartment: "",
    city: "",
    phone: "",
    email: "",
    saveInfo: true,
  });
  const [payment, setPayment] = useState("cod");
  const [card, setCard] = useState({
    number: "",
    name: "",
    expiry: "",
    cvc: "",
  });
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
        0
      ),
    [cartItems]
  );
  const discount = appliedCoupon
    ? Math.round(subtotal * appliedCoupon.rate * 100) / 100
    : 0;
  const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);

  function setField(key, value) {
    setBilling((b) => ({ ...b, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function setCardField(key, value) {
    setCard((c) => ({ ...c, [key]: value }));
    setErrors((e) => ({ ...e, ["card_" + key]: undefined }));
  }

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (COUPONS[code]) {
      setAppliedCoupon({ code, rate: COUPONS[code] });
      setCouponError("");
    } else {
      setAppliedCoupon(null);
      setCouponError("Invalid coupon code");
    }
  }

  function validate() {
    const e = {};
    if (!billing.firstName.trim()) e.firstName = "Required";
    if (!billing.street.trim()) e.street = "Required";
    if (!billing.city.trim()) e.city = "Required";
    if (!billing.phone.trim()) e.phone = "Required";
    else if (!/^[+\d][\d\s-]{6,}$/.test(billing.phone.trim()))
      e.phone = "Enter a valid phone number";
    if (!billing.email.trim()) e.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billing.email.trim()))
      e.email = "Enter a valid email address";

    if (payment === "card") {
      if (!luhnValid(card.number)) e.card_number = "Enter a valid card number";
      if (!card.name.trim()) e.card_name = "Required";
      const m = card.expiry.match(/^(\d{2})\/(\d{2})$/);
      if (!m) {
        e.card_expiry = "MM/YY";
      } else {
        const month = parseInt(m[1], 10);
        const year = 2000 + parseInt(m[2], 10);
        const now = new Date();
        if (month < 1 || month > 12) e.card_expiry = "Invalid month";
        else if (
          year < now.getFullYear() ||
          (year === now.getFullYear() && month < now.getMonth() + 1)
        )
          e.card_expiry = "Card expired";
      }
      if (!/^\d{3,4}$/.test(card.cvc)) e.card_cvc = "3-4 digits";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function placeOrder(ev) {
    ev.preventDefault();
    if (cartItems.length === 0 || placing) return;
    if (!validate()) return;
    setPlacing(true);

    const order = {
      id: "EX-" + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      items: cartItems.map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        quantity: item.quantity || 1,
        image: Array.isArray(item.images) ? item.images[0] : item.images,
      })),
      subtotal,
      discount,
      coupon: appliedCoupon ? appliedCoupon.code : null,
      shipping: 0,
      total,
      billing: {
        name: billing.firstName.trim(),
        street: billing.street.trim(),
        apartment: billing.apartment.trim(),
        city: billing.city.trim(),
        phone: billing.phone.trim(),
        email: billing.email.trim(),
      },
      payment:
        payment === "card"
          ? { method: "card", last4: card.number.replace(/\D/g, "").slice(-4) }
          : { method: "cod" },
      status: "Processing",
    };

    // Demo processing delay, then store the order locally
    setTimeout(() => {
      try {
        const existing = JSON.parse(
          window.localStorage.getItem("orders") || "[]"
        );
        existing.unshift(order);
        window.localStorage.setItem("orders", JSON.stringify(existing));
        if (billing.saveInfo) {
          window.localStorage.setItem("billing", JSON.stringify(billing));
        }
      } catch {
        // ignore
      }
      clearCart();
      setPlacing(false);
      navigate("/order-success", { state: { orderId: order.id } });
    }, 1500);
  }

  // Restore saved billing info once
  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem("billing");
      if (saved) setBilling((b) => ({ ...b, ...JSON.parse(saved) }));
    } catch {
      // ignore
    }
  }, []);

  const err = (key) =>
    errors[key] ? <span style={errorTextStyle}>{errors[key]}</span> : null;

  const inputFor = (key) => ({
    ...inputStyle,
    border: errors[key] ? "1px solid #DB4444" : inputStyle.border,
  });

  return (
    <div className="checkout-responsive-container">
      {/* Billing Details Form */}
      <form className="checkout-form-section" onSubmit={placeOrder} noValidate>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 28 }}>
          Billing Details
        </h2>
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>
            First Name<span style={{ color: BRAND }}>*</span>
          </label>
          <input
            type="text"
            style={inputFor("firstName")}
            value={billing.firstName}
            onChange={(e) => setField("firstName", e.target.value)}
          />
          {err("firstName")}
        </div>
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Company Name</label>
          <input
            type="text"
            style={inputStyle}
            value={billing.company}
            onChange={(e) => setField("company", e.target.value)}
          />
        </div>
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>
            Street Address<span style={{ color: BRAND }}>*</span>
          </label>
          <input
            type="text"
            style={inputFor("street")}
            value={billing.street}
            onChange={(e) => setField("street", e.target.value)}
          />
          {err("street")}
        </div>
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Apartment, floor, etc. (optional)</label>
          <input
            type="text"
            style={inputStyle}
            value={billing.apartment}
            onChange={(e) => setField("apartment", e.target.value)}
          />
        </div>
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>
            Town/City<span style={{ color: BRAND }}>*</span>
          </label>
          <input
            type="text"
            style={inputFor("city")}
            value={billing.city}
            onChange={(e) => setField("city", e.target.value)}
          />
          {err("city")}
        </div>
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>
            Phone Number<span style={{ color: BRAND }}>*</span>
          </label>
          <input
            type="text"
            style={inputFor("phone")}
            value={billing.phone}
            onChange={(e) => setField("phone", e.target.value)}
          />
          {err("phone")}
        </div>
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>
            Email Address<span style={{ color: BRAND }}>*</span>
          </label>
          <input
            type="email"
            style={inputFor("email")}
            value={billing.email}
            onChange={(e) => setField("email", e.target.value)}
          />
          {err("email")}
        </div>
        <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
          <input
            type="checkbox"
            id="save-info"
            checked={billing.saveInfo}
            onChange={(e) => setField("saveInfo", e.target.checked)}
            style={{
              accentColor: BRAND,
              width: 18,
              height: 18,
              marginRight: 8,
            }}
          />
          <label htmlFor="save-info" style={{ fontSize: 14, color: "#222" }}>
            Save this information for faster check-out next time
          </label>
        </div>
      </form>

      {/* Order Summary Card */}
      <div className="checkout-summary-section">
        {cartItems.length === 0 ? (
          <div style={{ color: "#888", textAlign: "center", marginBottom: 18 }}>
            Your cart is empty.{" "}
            <Link to="/products" style={{ color: BRAND }}>
              Browse products
            </Link>
          </div>
        ) : (
          cartItems.map((item) => (
            <div
              key={item.id}
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <img
                src={Array.isArray(item.images) ? item.images[0] : item.images}
                alt={item.title}
                style={{
                  width: 38,
                  height: 38,
                  objectFit: "contain",
                  marginRight: 12,
                  borderRadius: 6,
                  background: "#f3f4f6",
                }}
              />
              <span style={{ flex: 1 }}>{item.title}</span>
              <span style={{ fontWeight: 500 }}>
                ${item.price} x {item.quantity}
              </span>
            </div>
          ))
        )}
        <div style={{ borderTop: "1px solid #eee", margin: "18px 0 10px 0" }} />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <span>Subtotal:</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        {appliedCoupon && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 6,
              color: "#16a34a",
            }}
          >
            <span>Discount ({appliedCoupon.code}):</span>
            <span>-${discount.toFixed(2)}</span>
          </div>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <span>Shipping:</span>
          <span>Free</span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontWeight: 600,
            marginBottom: 18,
          }}
        >
          <span>Total:</span>
          <span>${total.toFixed(2)}</span>
        </div>

        {/* Payment method */}
        <div style={{ marginBottom: 18 }}>
          <div
            style={{ display: "flex", alignItems: "center", marginBottom: 8 }}
          >
            <input
              type="radio"
              id="card"
              name="payment"
              checked={payment === "card"}
              onChange={() => setPayment("card")}
              style={{ accentColor: BRAND, marginRight: 8 }}
            />
            <label htmlFor="card" style={{ fontSize: 15, marginRight: 12 }}>
              Card (demo)
            </label>
            <span style={cardChipStyle}>VISA</span>
            <span style={{ ...cardChipStyle, color: "#EB001B" }}>
              &#9679;&#9679;
            </span>
          </div>
          {payment === "card" && (
            <div
              style={{
                background: "#fafbfc",
                border: "1px solid #eee",
                borderRadius: 8,
                padding: 16,
                marginBottom: 8,
              }}
            >
              <div style={demoNoteStyle}>
                Demo checkout - no real payment is processed. Try 4242 4242
                4242 4242.
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Card Number</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="1234 5678 9012 3456"
                  style={inputFor("card_number")}
                  value={card.number}
                  onChange={(e) =>
                    setCardField("number", formatCardNumber(e.target.value))
                  }
                />
                {err("card_number")}
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle}>Name on Card</label>
                <input
                  type="text"
                  style={inputFor("card_name")}
                  value={card.name}
                  onChange={(e) => setCardField("name", e.target.value)}
                />
                {err("card_name")}
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Expiry</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="MM/YY"
                    style={inputFor("card_expiry")}
                    value={card.expiry}
                    onChange={(e) =>
                      setCardField("expiry", formatExpiry(e.target.value))
                    }
                  />
                  {err("card_expiry")}
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>CVC</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    placeholder="123"
                    style={inputFor("card_cvc")}
                    value={card.cvc}
                    onChange={(e) =>
                      setCardField(
                        "cvc",
                        e.target.value.replace(/\D/g, "").slice(0, 4)
                      )
                    }
                  />
                  {err("card_cvc")}
                </div>
              </div>
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center" }}>
            <input
              type="radio"
              id="cod"
              name="payment"
              checked={payment === "cod"}
              onChange={() => setPayment("cod")}
              style={{ accentColor: BRAND, marginRight: 8 }}
            />
            <label htmlFor="cod" style={{ fontSize: 15 }}>
              Cash on delivery
            </label>
          </div>
        </div>

        {/* Coupon */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              type="text"
              placeholder="Coupon Code (try SAVE10)"
              style={{ ...inputStyle, flex: 1, marginBottom: 0 }}
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
            />
            <button type="button" style={couponBtnStyle} onClick={applyCoupon}>
              Apply Coupon
            </button>
          </div>
          {couponError && <span style={errorTextStyle}>{couponError}</span>}
          {appliedCoupon && (
            <span style={{ color: "#16a34a", fontSize: 13 }}>
              {appliedCoupon.code} applied: {appliedCoupon.rate * 100}% off
            </span>
          )}
        </div>

        <button
          type="submit"
          onClick={placeOrder}
          disabled={cartItems.length === 0 || placing}
          style={{
            ...placeOrderBtnStyle,
            opacity: cartItems.length === 0 || placing ? 0.7 : 1,
            cursor:
              cartItems.length === 0 || placing ? "not-allowed" : "pointer",
          }}
        >
          {placing ? "Processing..." : "Place Order"}
        </button>
      </div>

      <style>{`
        .checkout-responsive-container {
          display: flex;
          justify-content: center;
          align-items: flex-start;
          min-height: 100vh;
          background: #fff;
          padding: 40px 0;
          gap: 32px;
          max-width: 900px;
          margin: 0 auto;
        }
        .checkout-form-section {
          flex: 1;
          max-width: 400px;
          margin-right: 48px;
        }
        .checkout-summary-section {
          flex: 1;
          max-width: 400px;
          background: #fff;
          border-radius: 10px;
          box-shadow: 0 2px 18px rgba(0,0,0,0.06);
          padding: 32px;
          min-width: 320px;
        }
        @media (max-width: 900px) {
          .checkout-responsive-container {
            max-width: 100vw;
            padding: 12px;
            gap: 16px;
          }
          .checkout-form-section {
            margin-right: 0;
            max-width: 100%;
          }
          .checkout-summary-section {
            max-width: 100%;
            margin-top: 24px;
            padding: 16px;
          }
        }
        @media (max-width: 600px) {
          .checkout-responsive-container {
            flex-direction: column;
            box-shadow: none;
            border-radius: 0;
            min-height: unset;
            padding: 0 0 24px 0;
          }
          .checkout-form-section {
            padding: 16px 8px;
            margin-right: 0;
            max-width: 100%;
          }
          .checkout-summary-section {
            max-width: 100%;
            margin-top: 0;
            box-shadow: none;
            border-radius: 0;
            padding: 16px 8px;
          }
        }
        label {
          font-weight: 600;
          font-size: 14px;
          margin-bottom: 6px;
          display: block;
          color: #222;
        }
      `}</style>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  border: "1px solid #eee",
  borderRadius: 6,
  background: "#fafbfc",
  fontSize: 15,
  marginTop: 6,
  marginBottom: 0,
  outline: "none",
  fontWeight: 500,
  color: "#222",
};

const labelStyle = {
  fontWeight: 600,
  fontSize: 14,
  marginBottom: 4,
  display: "block",
};

const errorTextStyle = {
  color: "#DB4444",
  fontSize: 12,
  marginTop: 4,
  display: "block",
};

const demoNoteStyle = {
  background: "#FFF5F5",
  border: "1px solid #FBD5D5",
  color: "#B91C1C",
  borderRadius: 6,
  padding: "8px 10px",
  fontSize: 12.5,
  marginBottom: 14,
  lineHeight: 1.5,
};

const cardChipStyle = {
  display: "inline-block",
  border: "1px solid #e5e7eb",
  borderRadius: 4,
  padding: "2px 7px",
  fontSize: 11,
  fontWeight: 800,
  color: "#1A1F71",
  background: "#fff",
  marginRight: 4,
  letterSpacing: "0.04em",
};

const couponBtnStyle = {
  background: "#DB4444",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  padding: "12px 18px",
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
};

const placeOrderBtnStyle = {
  display: "block",
  width: "100%",
  background: "#DB4444",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  padding: "14px 0",
  fontWeight: 600,
  fontSize: 16,
  textAlign: "center",
  marginTop: 10,
};

export default Checkout;
