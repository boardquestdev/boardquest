import { useEffect, useState, useRef } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import useRefreshToken from "@/hooks/useRefreshToken";
import useAuth from "@/hooks/useAuth";
import { queryClient } from "@/lib/queryClient";
import { Spinner } from "@/components/ui/spinner";

function PersistentSession() {
  const { auth, setAuth } = useAuth();
  const refresh = useRefreshToken();
  const navigate = useNavigate();

  // If we already have an accessToken in memory, we do not need to show loading or refresh
  const hasAccessToken = Boolean(auth?.accessToken);
  const [isLoading, setIsLoading] = useState(!hasAccessToken);
  const verifyStartedRef = useRef(false);

  useEffect(() => {
    // If we already have an active access token, no verification needed
    if (hasAccessToken) {
      setIsLoading(false);
      return;
    }

    // Ensure verification only executes once on mount
    if (verifyStartedRef.current) return;
    verifyStartedRef.current = true;

    let isMounted = true;

    const verifyRefreshToken = async () => {
      try {
        const token = await refresh();
        if (!token && isMounted) {
          setAuth({});
          try {
            localStorage.removeItem("bq_user");
          } catch {
            // ignore storage errors
          }
          queryClient.clear();
          navigate("/login", { replace: true });
        }
      } catch (err) {
        console.error("Session refresh error:", err);
        if (isMounted) {
          setAuth({});
          try {
            localStorage.removeItem("bq_user");
          } catch {
            // ignore storage errors
          }
          queryClient.clear();
          navigate("/login", { replace: true });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    verifyRefreshToken();

    return () => {
      isMounted = false;
    };
  }, [hasAccessToken, refresh, navigate, setAuth]);

  // While waiting for initial token verification, show a subtle loading spinner
  // to prevent unauthenticated children from firing a barrage of 401 requests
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
