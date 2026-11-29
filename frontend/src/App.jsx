import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/customer/Dashboard";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";

import ProtectedAdminRoute from "./components/common/ProtectedAdminRoute";

function Home() {
  return (
    <div className="container text-center mt-5">
      <h1>Online Bank Management System</h1>
      <p>Welcome to your digital banking experience.</p>

      <Link to="/login" className="btn btn-primary mt-3">
        Customer Login
      </Link>

      <Link to="/register" className="btn btn-outline-primary mt-3 ms-2">
        Create Account
      </Link>

      <div className="mt-4">
        <Link to="/admin/login" className="btn btn-dark">
          Admin Portal
        </Link>
      </div>
    </div>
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
