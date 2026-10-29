import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import useRefreshToken from "@/hooks/useRefreshToken";
import useAuth from "@/hooks/useAuth";

function PersistentSession() {
  const { setAuth } = useAuth();
  const refresh = useRefreshToken();
  const navigate = useNavigate();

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
      }
    };

    verifyRefreshToken();

    return () => {
      isMounted = false;
    };
  }, [refresh, navigate, setAuth]);

  // Immediately render the layout and let session verification run silently in the background
  return <Outlet />;
}

export default PersistentSession;
