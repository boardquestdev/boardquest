import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import type { ReviewCenterRepresentative } from "../types/types";
import {
  fetchReviewCenterCandidates,
  type ReviewCenterCandidateWithScore,
} from "../services/reviewCenterPdfExportService";

export function useReviewCenterCandidatesExport(reviewCenterId?: string) {
  const axiosPrivate = useAxiosPrivate();

  return useQuery<{
    reviewCenter: ReviewCenterRepresentative | null;
    candidates: ReviewCenterCandidateWithScore[];
    schoolYears: string[];
  }>({
    queryKey: ["reviewCenterCandidatesExport", reviewCenterId],
    queryFn: async () => {
      if (!reviewCenterId) {
        throw new Error("Review Center ID is required");
      }
      const [centerRes, candidatesRes] = await Promise.all([
        axiosPrivate.get(`/review-center/${reviewCenterId}`).catch(() => null),
        fetchReviewCenterCandidates(axiosPrivate, reviewCenterId),
      ]);

      let center: ReviewCenterRepresentative | null = null;
      if (centerRes?.data?.data?.reviewCenter) {
        center = centerRes.data.data.reviewCenter;
      } else if (centerRes?.data?.reviewCenter) {
        center = centerRes.data.reviewCenter;
      }

      return {
        reviewCenter: center,
        candidates: candidatesRes.candidates,
        schoolYears: candidatesRes.schoolYears,
      };
    },
    enabled: Boolean(reviewCenterId),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export default useReviewCenterCandidatesExport;
