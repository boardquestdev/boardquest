import { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import useRefreshToken from "@/hooks/useRefreshToken";
import useAuth from "@/hooks/useAuth";
import { Spinner } from "@/components/ui/spinner";

function PersistentSession() {
  const { auth, setAuth } = useAuth();
  const refresh = useRefreshToken();
  const navigate = useNavigate();
  const location = useLocation();

  const hasUserId = Boolean(
    auth?.data?.user?.id || (auth as any)?.user?.id || (auth as any)?.id,
  );
  const [isLoading, setIsLoading] = useState(!hasUserId);

  useEffect(() => {
    let isCurrent = true;

    const verifyRefreshToken = async () => {
      try {
        const result = await refresh();
        if (!isCurrent) return;
        if (!result?.user && !hasUserId) {
          setAuth(null);
          navigate("/login", { replace: true, state: { from: location } });
        }
      } catch (err) {
        console.error("Session refresh error:", err);
        if (!isCurrent) return;
        if (!hasUserId) {
          setAuth(null);
          navigate("/login", { replace: true, state: { from: location } });
        }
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
  }, [hasUserId, refresh, navigate, location, setAuth]);

  if (isLoading && !hasUserId) {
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
