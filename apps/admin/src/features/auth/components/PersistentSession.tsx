import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import useRefreshToken from "@/hooks/useRefreshToken";
import useAuth from "@/hooks/useAuth";
import { Spinner } from "@/components/ui/spinner";

function PersistentSession() {
  const { auth, setAuth } = useAuth();
  const refresh = useRefreshToken();
  const navigate = useNavigate();
  const currentUser = auth?.data?.user || auth?.user;
  const hasUserId = Boolean(
    currentUser?.id || (currentUser as any)?._id || (auth as any)?.id,
  );
  const [isLoading, setIsLoading] = useState(!hasUserId);

  useEffect(() => {
    let isMounted = true;

    const verifyRefreshToken = async () => {
      try {
        const token = await refresh();
        if (!token && isMounted) {
          setAuth({});
          try {
            localStorage.removeItem("bq_user");
          } catch {
            // ignore
          }
          navigate("/login", { replace: true });
        }
      } catch (err) {
        console.error("Session refresh error:", err);
        if (isMounted) {
          setAuth({});
          try {
            localStorage.removeItem("bq_user");
          } catch {
            // ignore
          }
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
  }, []); // Run once on session mount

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
