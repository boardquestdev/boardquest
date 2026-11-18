import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "@/hooks/useAuth";

export function RedirectIfAuthenticated() {
  const { auth } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";
  const target = from === "/login" ? "/" : from;

  // Only consider authenticated if a valid in-memory accessToken exists.
  // Never redirect on stale cached user profile to prevent ping-pong redirect loops.
  const isAuthenticated = Boolean(auth?.accessToken);

  if (isAuthenticated) {
    const currentUser = auth?.data?.user || auth?.user;
    const userRole = String(currentUser?.role || "").toUpperCase();
    const isFacultyRole = ["DEAN", "TEAMLEAD", "TEACHER"].includes(userRole);
    if (isFacultyRole && currentUser?.mustChangePassword === true) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}

export default RedirectIfAuthenticated;
