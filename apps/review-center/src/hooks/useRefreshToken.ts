import rcAxios from "@/lib/axios";

// Module-level lock/promise to prevent multiple simultaneous refresh calls
let rcRefreshPromise: Promise<{ user: any; accessToken: string } | null> | null = null;

export const useRefreshToken = () => {
  const refresh = async () => {
    if (rcRefreshPromise) {
      return rcRefreshPromise;
    }

    rcRefreshPromise = rcAxios
      .get("/auth/refresh")
      .then((res) => {
        const userData = res.data?.data?.user || res.data?.user;
        const accessToken = res.data?.data?.accessToken;
        return { user: userData, accessToken };
      })
      .catch((err) => {
        console.error("Review center session refresh failed:", err);
        return null;
      })
      .finally(() => {
        rcRefreshPromise = null;
      });

    return rcRefreshPromise;
  };

  return refresh;
};

export default useRefreshToken;
