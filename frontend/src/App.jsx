import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/customer/Dashboard";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";

import ProtectedAdminRoute from "./components/common/ProtectedAdminRoute";

function Home() {
  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .home-wrapper {
          min-height: 100vh;
          width: 100%;
          background:
            linear-gradient(135deg, rgba(8, 15, 35, 0.94), rgba(20, 55, 115, 0.82)),
            url("https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80");
          background-size: cover;
          background-position: center;
          background-attachment: fixed;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 30px 20px;
          position: relative;
          overflow: hidden;
        }

        .home-wrapper::before,
        .home-wrapper::after {
          content: "";
          position: absolute;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: rgba(59, 130, 246, 0.15);
          filter: blur(70px);
          pointer-events: none;
        }

        .home-wrapper::before {
          top: -100px;
          left: -100px;
        }

        .home-wrapper::after {
          bottom: -120px;
          right: -100px;
        }

        .home-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 760px;
          padding: 65px 45px;
          text-align: center;
          color: white;
          background: rgba(255, 255, 255, 0.09);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 28px;
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow: 0 25px 70px rgba(0, 0, 0, 0.35);
          animation: fadeIn 0.8s ease;
        }

        .home-badge {
          display: inline-block;
          padding: 9px 20px;
          margin-bottom: 25px;
          border-radius: 50px;
          color: #93c5fd;
          background: rgba(59, 130, 246, 0.15);
          border: 1px solid rgba(147, 197, 253, 0.35);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .home-title {
          font-size: clamp(2rem, 5vw, 3.5rem);
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -1.5px;
          margin-bottom: 22px;
        }

        .home-title span {
          color: #60a5fa;
        }

        .home-description {
          max-width: 570px;
          margin: 0 auto 35px;
          color: #cbd5e1;
          font-size: 16px;
          line-height: 1.8;
        }

        .home-buttons {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 15px;
        }

        .home-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 175px;
          padding: 14px 25px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .home-btn-primary {
          color: white;
          background: linear-gradient(135deg, #2563eb, #3b82f6);
          box-shadow: 0 8px 25px rgba(37, 99, 235, 0.35);
        }

        .home-btn-primary:hover {
          color: white;
          transform: translateY(-4px);
          box-shadow: 0 12px 30px rgba(37, 99, 235, 0.5);
        }

        .home-btn-outline {
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.5);
          background: rgba(255, 255, 255, 0.06);
        }

        .home-btn-outline:hover {
          color: #0f172a;
          background: white;
          transform: translateY(-4px);
        }

        .home-divider {
          margin: 42px 0 25px;
          border-color: rgba(255, 255, 255, 0.18);
        }

        .admin-section p {
          color: #94a3b8;
          font-size: 13px;
          margin-bottom: 15px;
        }

        .admin-btn {
          display: inline-block;
          padding: 11px 25px;
          color: #e2e8f0;
          background: rgba(15, 23, 42, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .admin-btn:hover {
          color: white;
          background: #1e40af;
          border-color: #60a5fa;
          transform: translateY(-3px);
        }

        .home-footer {
          margin-top: 35px;
          color: #94a3b8;
          font-size: 12px;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 576px) {
          .home-card {
            padding: 45px 22px;
            border-radius: 20px;
          }

          .home-description {
            font-size: 14px;
          }

          .home-buttons {
            flex-direction: column;
          }

          .home-btn {
            width: 100%;
          }
        }
      `}</style>

      <div className="home-wrapper">
        <div className="home-card">
          <span className="home-badge">Secure • Smart • Reliable Banking</span>

          <h1 className="home-title">
            Online Bank <span>Management</span> System
          </h1>

          <p className="home-description">
            Experience simple, secure, and smarter digital banking. Manage your
            accounts, track transactions, and take control of your finances
            anytime, anywhere.
          </p>

          <div className="home-buttons">
            <Link to="/login" className="home-btn home-btn-primary">
              Customer Login →
            </Link>

            <Link to="/register" className="home-btn home-btn-outline">
              Create Account +
            </Link>
          </div>

          <hr className="home-divider" />

          <div className="admin-section">
            <p>Authorized Bank Personnel Only</p>

            <Link to="/admin/login" className="admin-btn">
              Admin Portal →
            </Link>
          </div>

          <div className="home-footer">
            © 2026 Online Bank Management System. All Rights Reserved.
          </div>
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Customer Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
