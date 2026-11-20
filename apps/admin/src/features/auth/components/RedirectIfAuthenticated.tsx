import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import useRefreshToken from "@/hooks/useRefreshToken";
import { Spinner } from "@/components/ui/spinner";

export function RedirectIfAuthenticated() {
  const { auth } = useAuth();
  const refresh = useRefreshToken();
  const location = useLocation();

  const stateFrom = (location.state as any)?.from;
  const rawFrom = typeof stateFrom === "string" ? stateFrom : stateFrom?.pathname;
  const target = (!rawFrom || rawFrom === "/login" || rawFrom.startsWith("/login")) ? "/" : rawFrom;

  // If already authenticated with an access token in memory, redirect immediately
  const hasAccessToken = Boolean(auth?.accessToken);

  // Check if we have a cached user profile from a previous session
  const hasStoredUser = Boolean(
    auth?.data?.user?.id ||
    auth?.user?.id ||
    (() => {
      try {
        const stored = localStorage.getItem("bq_user");
        if (stored) {
          const parsed = JSON.parse(stored);
          return Boolean(parsed?.id || parsed?._id);
        }
      } catch {
        // ignore storage errors
      }
      return false;
    })()
  );

  // We only show a loading state and attempt refresh if there is a suspected session and no access token
  const [isChecking, setIsChecking] = useState(!hasAccessToken && hasStoredUser);

  useEffect(() => {
    if (hasAccessToken || !hasStoredUser) {
      setIsChecking(false);
      return;
    }

    let isMounted = true;

    const verifyExistingSession = async () => {
      try {
        await refresh();
      } catch {
        // On error or expired session, useRefreshToken cleans up auth and bq_user
      } finally {
        if (isMounted) {
          setIsChecking(false);
        }
      }
    };

    verifyExistingSession();

    return () => {
      isMounted = false;
    };
  }, [hasAccessToken, hasStoredUser, refresh]);

  if (isChecking) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-foreground font-sans">
        <div className="flex flex-col items-center gap-3">
          <Spinner size="lg" variant="default" />
          <p className="text-xs font-semibold text-muted-foreground animate-pulse">
            Checking session...
          </p>
        </div>
      </div>
    );
  }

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
