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
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}

export default RedirectIfAuthenticated;
