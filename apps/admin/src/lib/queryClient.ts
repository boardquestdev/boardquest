import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 3, // 3 minutes - navigating between pages uses instant cached data
      gcTime: 1000 * 60 * 15, // 15 minutes before unused cache is collected
      refetchOnWindowFocus: false, // Don't trigger refetch storms on browser tab focus
      retry: (failureCount, error: any) => {
        if (
          error?.response?.status === 401 ||
          error?.response?.status === 403 ||
          error?.status === 401 ||
          error?.status === 403
        ) {
          return false;
        }
        return failureCount < 2;
      },
    },
  },
});

export default queryClient;
