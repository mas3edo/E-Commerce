import React, { useContext } from "react";
import { AuthContext } from "./contaxt";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

export const authStyles = `
  .auth-wrap {
    min-height: calc(100vh - 120px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 20px 80px;
    background: #fafafa;
  }

  .auth-card {
    display: flex;
    flex-direction: row;
    background: #fff;
    border-radius: 16px;
    overflow: hidden;
    max-width: 980px;
    width: 100%;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.10);
  }

  .auth-brand {
    flex: 1.1;
    background: linear-gradient(150deg, #e05555 0%, #db4444 45%, #a82c2c 100%);
    color: #fff;
    padding: 56px 44px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    position: relative;
  }

  .auth-brand-logo {
    font-size: 30px;
    font-weight: 800;
    letter-spacing: 0.5px;
    margin-bottom: 14px;
  }

  .auth-brand-logo span {
    background: #fff;
    color: #db4444;
    border-radius: 8px;
    padding: 0 10px;
    margin-right: 8px;
  }

  .auth-brand h1 {
    font-size: 26px;
    font-weight: 700;
    line-height: 1.35;
    margin: 18px 0 10px;
  }

  .auth-brand p {
    font-size: 14px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.85);
    margin-bottom: 26px;
  }

  .auth-benefits {
    list-style: none;
    padding: 0;
    margin: 0 0 30px;
  }

  .auth-benefits li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    margin-bottom: 12px;
    color: rgba(255, 255, 255, 0.95);
  }

  .auth-benefits li::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #fff;
    flex-shrink: 0;
  }

  .auth-offer {
    display: inline-block;
    background: rgba(255, 255, 255, 0.15);
    border: 1px dashed rgba(255, 255, 255, 0.6);
    border-radius: 10px;
    padding: 12px 16px;
    font-size: 13px;
  }

  .auth-offer strong {
    display: block;
    font-size: 15px;
    letter-spacing: 1px;
  }

  .auth-form-side {
    flex: 1;
    padding: 56px 44px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .auth-form-side h2 {
    margin-bottom: 8px;
    font-size: 26px;
    font-weight: 700;
    color: #111;
  }

  .auth-form-side > p {
    color: #777;
    margin-bottom: 28px;
    font-size: 14px;
  }

  .auth-form input {
    width: 100%;
    padding: 13px 14px;
    margin-bottom: 16px;
    border: 1px solid #e2e2e2;
    border-radius: 8px;
    font-size: 14px;
    background: #fff;
    box-sizing: border-box;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .auth-form input:focus {
    outline: none;
    border-color: #db4444;
    box-shadow: 0 0 0 3px rgba(219, 68, 68, 0.12);
  }

  .auth-submit {
    width: 100%;
    padding: 14px;
    background: #db4444;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, transform 0.15s;
  }

  .auth-submit:hover {
    background: #b03a3a;
    transform: translateY(-1px);
  }

  .auth-google {
    width: 100%;
    margin-top: 14px;
    padding: 12px;
    background: #fff;
    border: 1px solid #ddd;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    font-size: 14px;
    cursor: pointer;
    transition: background 0.2s;
  }

  .auth-google:hover {
    background: #f6f6f6;
  }

  .auth-google img {
    width: 18px;
    height: 18px;
  }

  .auth-switch {
    margin-top: 22px;
    font-size: 14px;
    color: #777;
    text-align: center;
  }

  .auth-switch a {
    color: #db4444;
    font-weight: 600;
    text-decoration: none;
    border-bottom: 1px solid #db4444;
    padding-bottom: 1px;
  }

  .auth-note {
    margin-top: 14px;
    font-size: 12px;
    color: #999;
    text-align: center;
  }

  @media (max-width: 820px) {
    .auth-card {
      flex-direction: column;
    }
    .auth-brand {
      padding: 36px 28px;
    }
    .auth-form-side {
      padding: 36px 28px 44px;
    }
  }
`;

export function BrandPanel() {
  return (
    <div className="auth-brand">
      <div className="auth-brand-logo">
        <span>E</span>Exclusive
      </div>
      <h1>Shop the brands you love, all in one place.</h1>
      <p>
        Exclusive Store brings electronics, fashion and everyday essentials
        together with members-only deals and fast delivery.
      </p>
      <ul className="auth-benefits">
        <li>Free delivery on every order</li>
        <li>Member-only flash sales and coupons</li>
        <li>Track your orders from your account</li>
      </ul>
      <div className="auth-offer">
        New here? Use code <strong>WELCOME15</strong>
        15% off your first order
      </div>
    </div>
  );
}

function LoginForm() {
  const { login } = useContext(AuthContext);
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();
  const handleGoogleLogin = () => {
    alert("Google Login is not implemented yet.");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const email = formData.get("email");
    const password = formData.get("password");
    const success = login(email, password);
    if (!email || !password) {
      setShowPopup(true);
      return;
    }
    if (success) {
      navigate("/home");
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <BrandPanel />
        <div className="auth-form-side">
          <h2>Log in to Exclusive</h2>
          <p>Enter your details below</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <input
              type="text"
              name="email"
              placeholder="Email or Phone Number"
            />
            <input type="password" name="password" placeholder="Password" />
            <button type="submit" className="auth-submit">
              Log In
            </button>
          </form>
          <button onClick={handleGoogleLogin} className="auth-google">
            <img
              src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg"
              alt="Google logo"
            />
            Log in with Google
          </button>
          <p className="auth-switch">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
          <p className="auth-note">
            Demo accounts only, your details stay in this browser.
          </p>
        </div>
      </div>
      {showPopup && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: "28px 36px",
              textAlign: "center",
              boxShadow: "0 12px 40px rgba(0,0,0,0.2)",
            }}
          >
            <h3 style={{ marginBottom: 18 }}>Please fill in all fields.</h3>
            <button
              onClick={() => setShowPopup(false)}
              style={{
                background: "#db4444",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "10px 28px",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
      <style>{authStyles}</style>
    </div>
  );
}

export default LoginForm;
