import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useReviewCenterAuth } from "@/hooks/useReviewCenterAuth";
import { Spinner } from "@/components/ui/spinner";

export function RedirectIfAuthenticated() {
  const { user, isLoading } = useReviewCenterAuth();
  const location = useLocation();

  const stateFrom = (location.state as any)?.from;
  const rawFrom = typeof stateFrom === "string" ? stateFrom : stateFrom?.pathname;
  const target = (!rawFrom || rawFrom === "/login" || rawFrom.startsWith("/login")) ? "/" : rawFrom;

  if (isLoading) {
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

  if (user) {
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}

export default RedirectIfAuthenticated;
