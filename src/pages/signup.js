import React, { useContext } from "react";
import { AuthContext } from "./contaxt";
import { Link, useNavigate } from "react-router-dom";
import { authStyles, BrandPanel } from "./login";

function SignupForm() {
  const { signup } = useContext(AuthContext);
  const [showPopup, setShowPopup] = React.useState(false);
  const navigate = useNavigate();
  const handleGoogleSignup = () => {
    alert("Google Sign-Up is not implemented yet.");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");
    if (!name || !email || !password) {
      return setShowPopup(true);
    }
    signup(name, email, password);
    navigate("/home");
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <BrandPanel />
        <div className="auth-form-side">
          <h2>Create an account</h2>
          <p>Enter your details below</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <input type="text" name="name" placeholder="Name" />
            <input type="text" name="email" placeholder="Email or Phone Number" />
            <input type="password" name="password" placeholder="Password" />
            <button type="submit" className="auth-submit">
              Create Account
            </button>
          </form>
          <button onClick={handleGoogleSignup} className="auth-google">
            <img
              src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg"
              alt="Google logo"
            />
            Sign up with Google
          </button>
          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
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

export default SignupForm;
