import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import rcAxios from "@/lib/axios";
import {
  MEDTECH_SUBJECT_DETAILS,
  type MedTechSubjectDetail,
} from "../types";

export interface CreateSubjectPayload {
  name: string;
  code?: string;
  description?: string;
  weightPercent?: number;
  themeColor?: string;
}

export function useReviewCenterSubjects() {
  return useQuery<{ subjects: MedTechSubjectDetail[] }>({
    queryKey: ["reviewCenterSubjects"],
    queryFn: async () => {
      try {
        const response = await rcAxios.get("/subjects");
        const list = response.data?.data?.subjects;
        if (Array.isArray(list) && list.length > 0) {
          return { subjects: list };
        }
        return { subjects: MEDTECH_SUBJECT_DETAILS };
      } catch (err) {
        console.warn("Failed to fetch custom subjects, falling back to standard subjects:", err);
        return { subjects: MEDTECH_SUBJECT_DETAILS };
      }
    },
    staleTime: 60 * 1000,
  });
}

export function useCreateReviewCenterSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateSubjectPayload) => {
      const response = await rcAxios.post("/subjects", payload);
      return response.data?.data?.subject as MedTechSubjectDetail;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviewCenterSubjects"] });
      queryClient.invalidateQueries({ queryKey: ["reviewCenterAssessments"] });
    },
  });
}

export function useDeleteReviewCenterSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (subjectId: string) => {
      const response = await rcAxios.delete(`/subjects/${subjectId}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviewCenterSubjects"] });
      queryClient.invalidateQueries({ queryKey: ["reviewCenterAssessments"] });
    },
  });
}

