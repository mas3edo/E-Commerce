import React from "react";
import { Truck, Headset, ShieldCheck } from "lucide-react";

const services = [
  {
    icon: <Truck size={34} strokeWidth={1.6} />,
    title: "FREE AND FAST DELIVERY",
    text: "Free delivery on all orders",
  },
  {
    icon: <Headset size={34} strokeWidth={1.6} />,
    title: "24/7 CUSTOMER SERVICE",
    text: "Friendly 24/7 customer support",
  },
  {
    icon: <ShieldCheck size={34} strokeWidth={1.6} />,
    title: "MONEY BACK GUARANTEE",
    text: "We return money within 30 days",
  },
];

function ServicesStrip() {
  return (
    <section className="services-strip">
      {services.map((s) => (
        <div className="service-item" key={s.title}>
          <div className="service-icon">{s.icon}</div>
          <h4>{s.title}</h4>
          <p>{s.text}</p>
        </div>
      ))}
      <style>{`
        .services-strip {
          display: flex;
          justify-content: center;
          gap: 60px;
          flex-wrap: wrap;
          margin: 70px 0 90px;
        }
        .service-item {
          text-align: center;
          max-width: 260px;
        }
        .service-icon {
          width: 72px;
          height: 72px;
          margin: 0 auto 18px;
          border-radius: 50%;
          background: #db4444;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 0 10px rgba(219, 68, 68, 0.15);
        }
        .service-item h4 {
          font-size: 16px;
          font-weight: 700;
          margin: 0 0 6px;
          color: #111;
        }
        .service-item p {
          font-size: 13px;
          color: #777;
          margin: 0;
        }
      `}</style>
    </section>
  );
}

export default ServicesStrip;
