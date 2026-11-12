import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "ngo" && user.verificationStatus !== "approved") {
    return <Navigate to="/pending-approval" replace />;
  }

  return children;
}

export default ProtectedRoute;