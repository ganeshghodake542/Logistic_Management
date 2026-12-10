import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const ProtectedRoute = ({ roles }) => {
  const { user, loading } = useAuth();

  // wait for /me to finish, or a refresh would briefly bounce you to login
  if (loading) return <p className="p-10">Loading...</p>;

  // not logged in
  if (!user) return <Navigate to="/login" replace />;

  // logged in but the wrong role
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
};

export default ProtectedRoute;