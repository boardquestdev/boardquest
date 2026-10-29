import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "@/hooks/useAuth";

export function RedirectIfAuthenticated() {
  const { auth } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";
  const target = from === "/login" ? "/" : from;

  const currentUser = auth?.data?.user || auth?.user;
  const isAuthenticated = Boolean(
    currentUser?.id ||
      (currentUser as any)?._id ||
      (auth as any)?.id ||
      auth?.accessToken,
  );

  if (isAuthenticated) {
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}

export default RedirectIfAuthenticated;
