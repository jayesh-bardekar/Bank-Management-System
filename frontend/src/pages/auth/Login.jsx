import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Login.css";

import {
  FaLandmark,
  FaUser,
  FaLock,
  FaArrowRight,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

function Login() {
  const navigate = useNavigate();

  const [accno, setAccno] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^\d{10}$/.test(accno)) {
      setError("Enter a valid 10-digit account number.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "https://bank-management-system-qdae.onrender.com/api/bank/login",
        {
          accno: Number(accno),
          password,
        },
      );

      const { token, account } = response.data;

      if (!token || !account) {
        throw new Error("Invalid login response from server.");
      }

      // Store JWT token and customer details separately
      sessionStorage.setItem("bankToken", token);
      sessionStorage.setItem("bankAccount", JSON.stringify(account));

      navigate("/dashboard");
    } catch (err) {
      console.error("Login Error:", err);

      if (err.response?.status === 401) {
        setError("Invalid account number or password.");
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to login. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-brand">
          <FaLandmark className="login-logo" />
          <h1>SecureBank</h1>
          <p>Banking made simple and secure.</p>
        </div>

        <div className="login-form-section">
          <h2>Welcome Back!</h2>
          <p>Login to access your bank account.</p>

          <form onSubmit={handleSubmit}>
            <div className="login-input-group">
              <label>Account Number</label>

              <div className="login-input-wrapper">
                <FaUser />

                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Enter 10-digit account number"
                  value={accno}
                  onChange={(e) =>
                    setAccno(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  maxLength={10}
                  required
                />
              </div>
            </div>

            <div className="login-input-group">
              <label>Password</label>

              <div className="login-input-wrapper">
                <FaLock />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {error && <div className="login-error">{error}</div>}

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
              {!loading && <FaArrowRight />}
            </button>
          </form>

          <div className="login-footer">
            <p>
              Don't have an account?
              <Link to="/register"> Create Account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
