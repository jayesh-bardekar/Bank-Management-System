import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import {
  FaLandmark,
  FaUserShield,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
} from "react-icons/fa";

import "./AdminLogin.css";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await axios.post(
        "https://bank-management-system-qdae.onrender.com/api/bank/create-admin",
        {
          email: email.trim(),
          password,
        },
      );

      const { token, admin } = response.data;

      if (!token || !admin) {
        throw new Error("Admin JWT token was not received from server.");
      }

      // Store admin authentication separately.
      sessionStorage.setItem("bankAdminToken", token);
      sessionStorage.setItem("bankAdmin", JSON.stringify(admin));

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      console.error("Admin Login Error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Invalid email or password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <FaLandmark />
          <h2>SecureBank</h2>
          <p>Administration Portal</p>
        </div>

        <div className="admin-login-icon">
          <FaUserShield />
        </div>

        <h3>Admin Login</h3>

        <p className="admin-login-subtitle">
          Sign in to manage your banking system
        </p>

        <form onSubmit={handleLogin}>
          <div className="admin-form-group">
            <label>Email Address</label>

            <div className="admin-input-wrapper">
              <FaUserShield />

              <input
                type="email"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="admin-form-group">
            <label>Password</label>

            <div className="admin-input-wrapper">
              <FaLock />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {error && (
            <div className="admin-login-error">
              {typeof error === "string"
                ? error
                : "Login failed. Please try again."}
            </div>
          )}

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}

            {!loading && <FaArrowRight />}
          </button>
        </form>

        <Link to="/" className="admin-back-link">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default AdminLogin;
