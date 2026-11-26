import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import type { StudentListItem, StudentAnalyticsResult, StudentTopicMasteryResponse } from "../types/types";

export function useStudentsList(params?: { search?: string; take?: number }) {
  const axiosPrivate = useAxiosPrivate();

  return useQuery<StudentListItem[]>({
    queryKey: ["studentsList", params],
    queryFn: async () => {
      try {
        const response = await axiosPrivate.get("/students/get", {
          params: {
            take: params?.take || 100,
            search: params?.search?.trim() || undefined,
            mode: "table",
          }
        });
        const resData = response.data?.data;
        const list = Array.isArray(resData) 
          ? resData 
          : resData?.students || resData?.data || [];
        return list;
      } catch (err) {
        return [];
      }
    }
  });
}

export function useStudentAnalyticsReport(selectedStudentId: string | null) {
  const axiosPrivate = useAxiosPrivate();

  return useQuery<StudentAnalyticsResult | null>({
    queryKey: ["studentReport", selectedStudentId],
    queryFn: async () => {
      if (!selectedStudentId) return null;
      try {
        const response = await axiosPrivate.get(`/analytics/student/${selectedStudentId}`);
        if (response.data?.data) return response.data.data;
        return null;
      } catch (err) {
        return null;
      }
    },
    enabled: !!selectedStudentId,
  });
}

export function useStudentTopicMastery(selectedStudentId: string | null, subject?: string) {
  const axiosPrivate = useAxiosPrivate();

  return useQuery<StudentTopicMasteryResponse | null>({
    queryKey: ["studentTopicMastery", selectedStudentId, subject],
    queryFn: async () => {
      if (!selectedStudentId) return null;
      try {
        const response = await axiosPrivate.get(`/analytics/student/${selectedStudentId}/topic-mastery`, {
          params: subject && subject !== "ALL" ? { subject } : undefined,
        });
        if (response.data?.data) return response.data.data;
        return null;
      } catch (err) {
        return null;
      }
    },
    enabled: !!selectedStudentId,
  });
}
