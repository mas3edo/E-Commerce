import React, { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "./cartcontext";

const BRAND = "#DB4444";
const STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

function loadOrders() {
  try {
    return JSON.parse(window.localStorage.getItem("orders") || "[]");
  } catch {
    return [];
  }
}

function Dashboard() {
  const { products } = useContext(CartContext);
  const [orders, setOrders] = useState(loadOrders);
  const [tab, setTab] = useState("overview");

  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status !== "Cancelled");
    const revenue = active.reduce((sum, o) => sum + (o.total || 0), 0);
    const itemsSold = active.reduce(
      (sum, o) => sum + o.items.reduce((n, i) => n + i.quantity, 0),
      0
    );
    return {
      revenue,
      orders: orders.length,
      itemsSold,
      avg: active.length ? revenue / active.length : 0,
    };
  }, [orders]);

  const chart = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        key,
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        total: 0,
      });
    }
    orders.forEach((o) => {
      if (o.status === "Cancelled") return;
      const key = (o.date || "").slice(0, 10);
      const day = days.find((d) => d.key === key);
      if (day) day.total += o.total || 0;
    });
    const max = Math.max(...days.map((d) => d.total), 1);
    return { days, max };
  }, [orders]);

  function setOrderStatus(id, status) {
    const updated = orders.map((o) => (o.id === id ? { ...o, status } : o));
    setOrders(updated);
    try {
      window.localStorage.setItem("orders", JSON.stringify(updated));
    } catch {
      // ignore
    }
  }

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-brand">Admin</div>
        <button
          className={"admin-nav" + (tab === "overview" ? " active" : "")}
          onClick={() => setTab("overview")}
        >
          Overview
        </button>
        <button
          className={"admin-nav" + (tab === "orders" ? " active" : "")}
          onClick={() => setTab("orders")}
        >
          Orders{orders.length > 0 ? ` (${orders.length})` : ""}
        </button>
        <button
          className={"admin-nav" + (tab === "products" ? " active" : "")}
          onClick={() => setTab("products")}
        >
          Products
        </button>
        <Link to="/" className="admin-nav admin-back">
          Back to store
        </Link>
      </aside>

      <main className="admin-main">
        {tab === "overview" && (
          <>
            <h1 className="admin-title">Overview</h1>
            <div className="admin-stats">
              <div className="admin-stat">
                <span className="admin-stat-label">Revenue</span>
                <span className="admin-stat-value">
                  ${stats.revenue.toFixed(2)}
                </span>
              </div>
              <div className="admin-stat">
                <span className="admin-stat-label">Orders</span>
                <span className="admin-stat-value">{stats.orders}</span>
              </div>
              <div className="admin-stat">
                <span className="admin-stat-label">Items sold</span>
                <span className="admin-stat-value">{stats.itemsSold}</span>
              </div>
              <div className="admin-stat">
                <span className="admin-stat-label">Avg. order</span>
                <span className="admin-stat-value">
                  ${stats.avg.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="admin-card">
              <h2 className="admin-card-title">Sales - last 7 days</h2>
              <div className="admin-chart">
                {chart.days.map((d) => (
                  <div className="admin-chart-col" key={d.key}>
                    <span className="admin-chart-val">
                      {d.total > 0 ? `$${d.total.toFixed(0)}` : ""}
                    </span>
                    <div
                      className="admin-chart-bar"
                      style={{ height: `${Math.max(4, (d.total / chart.max) * 140)}px` }}
                      title={`$${d.total.toFixed(2)}`}
                    />
                    <span className="admin-chart-day">{d.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-card">
              <h2 className="admin-card-title">Recent orders</h2>
              {orders.length === 0 ? (
                <p className="admin-empty">
                  No orders yet. Place a demo order from the{" "}
                  <Link to="/checkout">checkout</Link> to see it here.
                </p>
              ) : (
                orders.slice(0, 5).map((o) => (
                  <div className="admin-order-row" key={o.id}>
                    <span className="admin-order-id">{o.id}</span>
                    <span className="admin-order-name">{o.billing.name}</span>
                    <span className={`admin-status s-${o.status.toLowerCase()}`}>
                      {o.status}
                    </span>
                    <span className="admin-order-total">
                      ${o.total.toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === "orders" && (
          <>
            <h1 className="admin-title">Orders</h1>
            <div className="admin-card">
              {orders.length === 0 ? (
                <p className="admin-empty">
                  No orders yet. Place a demo order from the{" "}
                  <Link to="/checkout">checkout</Link> to see it here.
                </p>
              ) : (
                orders.map((o) => (
                  <div className="admin-order-block" key={o.id}>
                    <div className="admin-order-block-head">
                      <div>
                        <div className="admin-order-id">{o.id}</div>
                        <div className="admin-order-meta">
                          {new Date(o.date).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {" - "}
                          {o.billing.name} - {o.billing.city}
                        </div>
                      </div>
                      <div className="admin-order-controls">
                        <select
                          value={o.status}
                          onChange={(e) => setOrderStatus(o.id, e.target.value)}
                          className="admin-status-select"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <span className="admin-order-total">
                          ${o.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="admin-order-items">
                      {o.items.map((i) => (
                        <span className="admin-order-item" key={i.id}>
                          <img src={i.image} alt={i.title} />
                          {i.title} x{i.quantity}
                        </span>
                      ))}
                    </div>
                    <div className="admin-order-pay">
                      {o.payment.method === "card"
                        ? `Card **${o.payment.last4} (demo)`
                        : "Cash on delivery"}
                      {o.coupon ? ` - coupon ${o.coupon}` : ""}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === "products" && (
          <>
            <h1 className="admin-title">Products</h1>
            <div className="admin-card admin-products-table-wrap">
              <table className="admin-products-table">
                <thead>
                  <tr>
                    <th></th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {products.slice(0, 30).map((p) => (
                    <tr key={p.id}>
                      <td>
                        <img
                          className="admin-product-img"
                          src={Array.isArray(p.images) ? p.images[0] : p.images}
                          alt={p.title}
                        />
                      </td>
                      <td>{p.title}</td>
                      <td className="admin-muted">{p.category?.name}</td>
                      <td>${p.price}</td>
                      <td>
                        <span
                          className={
                            "admin-stock" + (p.stock < 10 ? " low" : "")
                          }
                        >
                          {p.stock ?? "-"}
                        </span>
                      </td>
                      <td className="admin-muted">
                        {p.rating ? Number(p.rating).toFixed(1) : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      <style>{`
        .admin-page {
          display: flex;
          min-height: 100vh;
          background: #fafafa;
        }
        .admin-sidebar {
          width: 220px;
          flex-shrink: 0;
          background: #fff;
          border-right: 1px solid #eee;
          padding: 28px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          position: sticky;
          top: 0;
          height: 100vh;
        }
        .admin-brand {
          font-weight: 800;
          font-size: 20px;
          color: ${BRAND};
          margin-bottom: 20px;
          padding: 0 10px;
        }
        .admin-nav {
          display: block;
          width: 100%;
          text-align: left;
          padding: 11px 14px;
          border: none;
          background: transparent;
          border-radius: 8px;
          font-size: 15px;
          font-weight: 500;
          color: #444;
          cursor: pointer;
          text-decoration: none;
        }
        .admin-nav:hover {
          background: #fdeaea;
          color: ${BRAND};
        }
        .admin-nav.active {
          background: ${BRAND};
          color: #fff;
        }
        .admin-back {
          margin-top: auto;
          color: #888;
        }
        .admin-main {
          flex: 1;
          padding: 32px 36px;
          max-width: 1000px;
        }
        .admin-title {
          font-size: 26px;
          font-weight: 700;
          margin-bottom: 22px;
        }
        .admin-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }
        .admin-stat {
          background: #fff;
          border: 1px solid #eee;
          border-radius: 12px;
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .admin-stat-label {
          color: #888;
          font-size: 13px;
        }
        .admin-stat-value {
          font-size: 24px;
          font-weight: 800;
          color: #222;
        }
        .admin-card {
          background: #fff;
          border: 1px solid #eee;
          border-radius: 12px;
          padding: 22px 24px;
          margin-bottom: 20px;
        }
        .admin-card-title {
          font-size: 17px;
          font-weight: 700;
          margin-bottom: 16px;
        }
        .admin-empty {
          color: #888;
          font-size: 14.5px;
        }
        .admin-empty a {
          color: ${BRAND};
        }
        .admin-chart {
          display: flex;
          align-items: flex-end;
          gap: 18px;
          height: 190px;
          padding-top: 10px;
        }
        .admin-chart-col {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          height: 100%;
          justify-content: flex-end;
        }
        .admin-chart-bar {
          width: 100%;
          max-width: 46px;
          background: linear-gradient(180deg, #E05555, ${BRAND});
          border-radius: 6px 6px 0 0;
        }
        .admin-chart-val {
          font-size: 12px;
          color: #666;
          font-weight: 600;
        }
        .admin-chart-day {
          font-size: 12.5px;
          color: #999;
        }
        .admin-order-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 10px 0;
          border-bottom: 1px solid #f3f3f3;
          font-size: 14.5px;
        }
        .admin-order-row:last-child {
          border-bottom: none;
        }
        .admin-order-id {
          font-weight: 700;
          min-width: 130px;
        }
        .admin-order-name {
          flex: 1;
          color: #555;
        }
        .admin-status {
          font-size: 12px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 20px;
          background: #fff5f5;
          color: ${BRAND};
        }
        .admin-status.s-shipped {
          background: #eef6ff;
          color: #1d4ed8;
        }
        .admin-status.s-delivered {
          background: #ecfdf5;
          color: #16a34a;
        }
        .admin-status.s-cancelled {
          background: #f3f4f6;
          color: #6b7280;
        }
        .admin-order-total {
          font-weight: 700;
          min-width: 80px;
          text-align: right;
        }
        .admin-order-block {
          border-bottom: 1px solid #f3f3f3;
          padding: 14px 0;
        }
        .admin-order-block:last-child {
          border-bottom: none;
        }
        .admin-order-block-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .admin-order-meta {
          color: #999;
          font-size: 13px;
          margin-top: 2px;
        }
        .admin-order-controls {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .admin-status-select {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 14px;
          color: ${BRAND};
          font-weight: 600;
          background: #fff;
          cursor: pointer;
        }
        .admin-order-items {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin: 10px 0 6px;
        }
        .admin-order-item {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #555;
          background: #fafafa;
          border: 1px solid #f0f0f0;
          border-radius: 8px;
          padding: 5px 10px 5px 5px;
        }
        .admin-order-item img {
          width: 30px;
          height: 30px;
          object-fit: contain;
          border-radius: 6px;
          background: #f3f4f6;
        }
        .admin-order-pay {
          font-size: 13px;
          color: #888;
        }
        .admin-products-table-wrap {
          overflow-x: auto;
        }
        .admin-products-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        .admin-products-table th {
          text-align: left;
          color: #999;
          font-size: 12.5px;
          padding: 0 10px 10px 0;
          border-bottom: 1px solid #eee;
        }
        .admin-products-table td {
          padding: 9px 10px 9px 0;
          border-bottom: 1px solid #f5f5f5;
          vertical-align: middle;
        }
        .admin-product-img {
          width: 38px;
          height: 38px;
          object-fit: contain;
          border-radius: 6px;
          background: #f3f4f6;
        }
        .admin-muted {
          color: #888;
        }
        .admin-stock {
          font-weight: 600;
        }
        .admin-stock.low {
          color: ${BRAND};
        }
        @media (max-width: 800px) {
          .admin-page {
            flex-direction: column;
          }
          .admin-sidebar {
            width: 100%;
            height: auto;
            position: static;
            flex-direction: row;
            flex-wrap: wrap;
            align-items: center;
            padding: 14px;
          }
          .admin-brand {
            margin-bottom: 0;
            margin-right: 10px;
          }
          .admin-nav {
            width: auto;
          }
          .admin-main {
            padding: 20px 14px;
          }
        }
      `}</style>
    </div>
  );
}

export default Dashboard;
