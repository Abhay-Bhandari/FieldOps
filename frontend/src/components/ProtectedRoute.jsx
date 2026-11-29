
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRole }) {

  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const redirectPath =
      user.role === "SUPERVISOR" ? "/supervisor" : "/";

    return <Navigate to={redirectPath} replace />;
  }

  return children;
}

export default ProtectedRoute;
