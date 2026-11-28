import React, { useState } from "react";
import { Link } from "react-router-dom";

const coupons = [
  {
    code: "SAVE10",
    title: "10% off everything",
    text: "Applies at checkout to your whole order.",
  },
  {
    code: "WELCOME15",
    title: "15% off your first order",
    text: "New customer welcome deal.",
  },
];

function CouponCard({ code, title, text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="promo-card">
      <div className="promo-card-info">
        <span className="promo-card-label">Limited offer</span>
        <h3>{title}</h3>
        <p>{text}</p>
        <div className="promo-card-actions">
          <button className="promo-code" onClick={copy} title="Copy code">
            {copied ? "Copied!" : code}
          </button>
          <Link to="/products" className="promo-shop">
            Shop now
          </Link>
        </div>
      </div>
    </div>
  );
}

function PromoBanner() {
  return (
    <section className="promo-banner">
      <div className="promo-grid">
        {coupons.map((c) => (
          <CouponCard key={c.code} {...c} />
        ))}
      </div>
      <style>{`
        .promo-banner {
          margin: 40px 0 10px;
        }
        .promo-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .promo-card {
          position: relative;
          border-radius: 16px;
          padding: 28px 30px;
          color: #fff;
          overflow: hidden;
          background: linear-gradient(120deg, #e05555 0%, #db4444 55%, #a82c2c 100%);
        }
        .promo-card:nth-child(2) {
          background: linear-gradient(120deg, #2b2b2b 0%, #161616 100%);
        }
        .promo-card::after {
          content: "%";
          position: absolute;
          right: -14px;
          bottom: -52px;
          font-size: 190px;
          font-weight: 800;
          color: rgba(255, 255, 255, 0.10);
          line-height: 1;
          pointer-events: none;
        }
        .promo-card-label {
          display: inline-block;
          font-size: 11px;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          background: rgba(255, 255, 255, 0.18);
          border-radius: 20px;
          padding: 4px 12px;
          margin-bottom: 12px;
        }
        .promo-card h3 {
          font-size: 22px;
          font-weight: 700;
          margin: 0 0 6px;
        }
        .promo-card p {
          font-size: 13px;
          color: rgba(255, 255, 255, 0.8);
          margin: 0 0 18px;
        }
        .promo-card-actions {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .promo-code {
          background: transparent;
          border: 1.5px dashed rgba(255, 255, 255, 0.8);
          color: #fff;
          border-radius: 8px;
          padding: 8px 18px;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 2px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .promo-code:hover {
          background: rgba(255, 255, 255, 0.12);
        }
        .promo-shop {
          color: #fff;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          border-bottom: 1.5px solid #fff;
          padding-bottom: 2px;
        }
        @media (max-width: 700px) {
          .promo-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}

export default PromoBanner;
