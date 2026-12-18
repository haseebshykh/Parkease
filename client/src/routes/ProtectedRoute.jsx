import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children, role, roles }) {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="page-space text-center">Loading your secure ParkEase session...</div>;
  if (!currentUser) return <Navigate to="/login" replace state={{ from: location }} />;

  const allowed = roles || (role ? [role] : []);
  if (allowed.length && !allowed.includes(currentUser.role)) {
    const destination = currentUser.role === "admin" ? "/admin" : currentUser.role === "operator" ? "/operator" : "/dashboard";
    return <Navigate to={destination} replace />;
  }

  return children;
}
