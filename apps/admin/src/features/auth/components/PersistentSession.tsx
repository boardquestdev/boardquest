import { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import useRefreshToken from "@/hooks/useRefreshToken";
import useAuth from "@/hooks/useAuth";
import { queryClient } from "@/lib/queryClient";
import { Spinner } from "@/components/ui/spinner";

function PersistentSession() {
  const { auth, setAuth } = useAuth();
  const refresh = useRefreshToken();
  const navigate = useNavigate();
  const location = useLocation();

  // If we already have an accessToken in memory, we are authenticated
  const hasAccessToken = Boolean(auth?.accessToken);
  const [isLoading, setIsLoading] = useState(!hasAccessToken);

  useEffect(() => {
    // If we already have an active access token, no verification needed
    if (hasAccessToken) {
      setIsLoading(false);
      return;
    }

    let isCurrent = true;

    const verifyRefreshToken = async () => {
      try {
        const token = await refresh();
        if (!isCurrent) return;

        if (!token) {
          setAuth({});
          try {
            localStorage.removeItem("bq_user");
            localStorage.removeItem("bq_auth_session");
          } catch {
            // ignore storage errors
          }
          queryClient.clear();
          navigate("/login", { replace: true, state: { from: location } });
        }
      } catch (err) {
        console.error("Session refresh error:", err);
        if (!isCurrent) return;

        setAuth({});
        try {
          localStorage.removeItem("bq_user");
          localStorage.removeItem("bq_auth_session");
        } catch {
          // ignore storage errors
        }
        queryClient.clear();
        navigate("/login", { replace: true, state: { from: location } });
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    };

    verifyRefreshToken();

    return () => {
      isCurrent = false;
    };
  }, [hasAccessToken, refresh, navigate, location, setAuth]);

  // Show a loading spinner only while verifying session on fresh launch or reload
  if (isLoading && !hasAccessToken) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-foreground font-sans">
        <div className="flex flex-col items-center gap-3">
          <Spinner size="lg" variant="default" />
          <p className="text-xs font-semibold text-muted-foreground animate-pulse">
            Loading session...
          </p>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

export default PersistentSession;
