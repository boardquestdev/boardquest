import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import type { Question } from "@/types/question";
import { fetchAllApprovedQuestions } from "../services/questionPdfExportService";

export function useAllApprovedQuestionsExport() {
  const axiosPrivate = useAxiosPrivate();

  return useQuery<Question[]>({
    queryKey: ["allApprovedQuestionsExport"],
    queryFn: async () => {
      return await fetchAllApprovedQuestions(axiosPrivate);
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export default useAllApprovedQuestionsExport;
