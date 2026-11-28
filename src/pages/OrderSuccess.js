import React from "react";
import { Link, useLocation } from "react-router-dom";

const BRAND = "#DB4444";

function OrderSuccess() {
  const location = useLocation();
  const orderId = location.state?.orderId;

  let order = null;
  try {
    const orders = JSON.parse(window.localStorage.getItem("orders") || "[]");
    order = orderId
      ? orders.find((o) => o.id === orderId)
      : orders[0];
  } catch {
    order = null;
  }

  const deliveryEstimate = order
    ? new Date(
        new Date(order.date).getTime() + 4 * 24 * 60 * 60 * 1000
      ).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="order-success-page">
      <div className="order-success-card">
        <div className="order-success-icon">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke="#fff"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h1 className="order-success-title">Order placed successfully</h1>
        {order ? (
          <>
            <p className="order-success-sub">
              Thank you, {order.billing.name}. Your order{" "}
              <strong>{order.id}</strong> is confirmed and being prepared.
            </p>
            <div className="order-success-summary">
              {order.items.map((item) => (
                <div className="order-success-item" key={item.id}>
                  <img src={item.image} alt={item.title} />
                  <span className="order-success-item-title">{item.title}</span>
                  <span className="order-success-item-qty">
                    ${item.price} x {item.quantity}
                  </span>
                </div>
              ))}
              <div className="order-success-rows">
                <div>
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                {order.discount > 0 && (
                  <div style={{ color: "#16a34a" }}>
                    <span>Discount{order.coupon ? ` (${order.coupon})` : ""}</span>
                    <span>-${order.discount.toFixed(2)}</span>
                  </div>
                )}
                <div>
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="order-success-total">
                  <span>Total</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
                <div>
                  <span>Payment</span>
                  <span>
                    {order.payment.method === "card"
                      ? `Card ending in ${order.payment.last4} (demo)`
                      : "Cash on delivery"}
                  </span>
                </div>
                <div>
                  <span>Delivery to</span>
                  <span>
                    {order.billing.street}, {order.billing.city}
                  </span>
                </div>
                <div>
                  <span>Estimated delivery</span>
                  <span>{deliveryEstimate}</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <p className="order-success-sub">
            Your order is confirmed and being prepared.
          </p>
        )}
        <div className="order-success-actions">
          <Link to="/profile" className="order-success-btn secondary">
            View my orders
          </Link>
          <Link to="/products" className="order-success-btn primary">
            Continue shopping
          </Link>
        </div>
      </div>
      <style>{`
        .order-success-page {
          min-height: 80vh;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 120px 16px 64px;
          background: #fff;
        }
        .order-success-card {
          width: 100%;
          max-width: 560px;
          text-align: center;
        }
        .order-success-icon {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background: ${BRAND};
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          box-shadow: 0 8px 24px rgba(219, 68, 68, 0.35);
        }
        .order-success-title {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 10px;
        }
        .order-success-sub {
          color: #555;
          font-size: 15px;
          margin-bottom: 26px;
        }
        .order-success-summary {
          text-align: left;
          border: 1px solid #eee;
          border-radius: 12px;
          padding: 20px 22px;
          margin-bottom: 26px;
          box-shadow: 0 2px 18px rgba(0,0,0,0.05);
        }
        .order-success-item {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }
        .order-success-item img {
          width: 40px;
          height: 40px;
          object-fit: contain;
          border-radius: 6px;
          background: #f3f4f6;
        }
        .order-success-item-title {
          flex: 1;
          font-size: 14.5px;
        }
        .order-success-item-qty {
          font-weight: 500;
          font-size: 14px;
          white-space: nowrap;
        }
        .order-success-rows > div {
          display: flex;
          justify-content: space-between;
          font-size: 14.5px;
          padding: 4px 0;
          color: #333;
        }
        .order-success-rows {
          border-top: 1px solid #eee;
          padding-top: 12px;
          margin-top: 6px;
        }
        .order-success-total {
          font-weight: 700;
          font-size: 16px;
          color: #111 !important;
        }
        .order-success-actions {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .order-success-btn {
          padding: 13px 26px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 15px;
          text-decoration: none;
        }
        .order-success-btn.primary {
          background: ${BRAND};
          color: #fff;
        }
        .order-success-btn.secondary {
          background: #fff;
          color: #222;
          border: 1px solid #ddd;
        }
      `}</style>
    </div>
  );
}

export default OrderSuccess;
