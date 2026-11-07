import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import type { LeaderboardStudent, LeaderboardCategory } from "../types/types";

export interface UseLeaderboardParams {
  category?: LeaderboardCategory;
  search?: string;
  subject?: string;
  timeHorizon?: string;
  skip?: number;
  limit?: number;
  enabled?: boolean;
}

export interface UseLeaderboardResponse {
  students: LeaderboardStudent[];
  total: number;
}

export function useLeaderboard(params?: UseLeaderboardParams) {
  const axiosPrivate = useAxiosPrivate();

  return useQuery<UseLeaderboardResponse>({
    queryKey: ["leaderboard", params],
    queryFn: async () => {
      const response = await axiosPrivate.get("/game/leaderboard", {
        params: {
          category: params?.category,
          search: params?.search,
          subject: params?.subject,
          timeHorizon: params?.timeHorizon,
          skip: params?.skip,
          limit: params?.limit,
        },
      });

      const resData = response.data?.data;

      if (Array.isArray(resData)) {
        return {
          students: resData,
          total: resData.length,
        };
      }

      const list: LeaderboardStudent[] =
        resData?.leaderboard || resData?.entries || resData?.students || [];
      const total: number = resData?.total ?? list.length;

      return {
        students: list,
        total,
      };
    },
    enabled: params?.enabled ?? true,
    staleTime: 1000 * 60 * 2, // 2 minutes
    refetchOnWindowFocus: false,
  });
}

export default useLeaderboard;

