
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import Loader from "../components/common/Loader";

function ProtectedRoute({
  allowedRoles = [],
  requireApproval = true,
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader message="Checking your account..." />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  const role = String(user.role || "").toLowerCase();

  const normalizedRoles = allowedRoles.map((item) =>
    String(item).toLowerCase()
  );

  if (
    normalizedRoles.length > 0 &&
    !normalizedRoles.includes(role)
  ) {
    return <Navigate to="/" replace />;
  }

  const artisanStatus = String(
    user.artisanStatus || ""
  ).toLowerCase();

  if (
    role === "artisan" &&
    requireApproval &&
    artisanStatus !== "approved"
  ) {
    return (
      <Navigate
        to="/artisan/pending-approval"
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
