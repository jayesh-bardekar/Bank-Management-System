import { Navigate, Outlet } from "react-router-dom";

const ProtectedAdminRoute = () => {
  const adminToken = sessionStorage.getItem("bankAdminToken");
  const admin = sessionStorage.getItem("bankAdmin");

  if (!adminToken || !admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedAdminRoute;
