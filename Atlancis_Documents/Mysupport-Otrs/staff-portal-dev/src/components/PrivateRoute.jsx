import { Navigate, useLocation } from "react-router-dom";
import keycloak from "../keycloak";
import { parseJwt } from "../config/Config";

export function PrivateRoute({ children, allowedRoles = [], allowedGroups = [] }) {
  const location = useLocation();

  // Check if authenticated (either from Keycloak object or sessionStorage)
  const isAuthenticated = keycloak.authenticated || sessionStorage.getItem('keycloak_authenticated') === 'true';

  // If not authenticated, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Role and Group checks (if specified)
  if (allowedRoles.length > 0 || allowedGroups.length > 0) {
    const token = keycloak.token || sessionStorage.getItem('keycloak_token');
    if (!token) {
      return <Navigate to="/login" replace />;
    }

    const decoded = parseJwt(token);
    const userRoles = decoded?.realm_access?.roles || [];
    const userGroups = decoded?.groups || [];

    const hasRoleAccess =
      allowedRoles.length === 0 ||
      allowedRoles.some((r) => userRoles.includes(r));

    const hasGroupAccess =
      allowedGroups.length === 0 ||
      allowedGroups.some((g) => userGroups.includes(g));

    if (!hasRoleAccess || !hasGroupAccess) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
            <p className="text-gray-600">You don't have permission to access this page.</p>
          </div>
        </div>
      );
    }
  }

  // All checks passed, render the children
  return children;
}
