import { useCallback } from "react";
import { AxiosInstance } from "../utils/AxiosInstance";
import useAuth from "@/hooks/useAuth";

// Module-level lock/promise to prevent multiple simultaneous refresh calls
let refreshPromise: Promise<string | null> | null = null;

const AUTH_USER_KEY = "bq_user";

const useRefreshToken = () => {
  const { setAuth } = useAuth();

  const refresh = useCallback(async (): Promise<string | null> => {
    if (refreshPromise) {
      return refreshPromise;
    }

    refreshPromise = (async () => {
      try {
        const res = await AxiosInstance.get("/auth/refresh");
        const resData = res.data?.data;
        const user = resData?.user || {
          id: resData?.id,
          role: resData?.role,
          email: resData?.email,
        };
        const accessToken = resData?.accessToken;

        setAuth((prev) => ({
          ...prev,
          data: {
            ...prev?.data,
            user: {
              ...prev?.data?.user,
              ...user,
            },
          },
          user: {
            ...(prev?.user || {}),
            ...user,
          },
          accessToken,
        }));

        try {
          if (user?.id || (user as any)?._id) {
            localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
          }
        } catch {
          // ignore
        }

        return accessToken || null;
      } catch {
        setAuth({});
        try {
          localStorage.removeItem(AUTH_USER_KEY);
          localStorage.removeItem("bq_auth_session");
        } catch {
          // ignore
        }
        return null;
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  }, [setAuth]);

  return refresh;
};

export default useRefreshToken;
