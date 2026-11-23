import { useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { showFeedback } from "@/components/modal";

export interface UpdateCategoryParams {
  categoryId?: string;
  subjectId?: string;
  name: string;
  icon?: string;
  weightPercent?: number;
}

export type UpdateSubjectParams = UpdateCategoryParams;

export function useUpdateCategory() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ categoryId, subjectId, name, icon, weightPercent }: UpdateCategoryParams) => {
      const targetId = subjectId || categoryId;
      const response = await axiosPrivate.put(
        `/questions/category/single/${targetId}`,
        {
          categoryId: targetId,
          subjectId: targetId,
          name,
          icon,
          weightPercent,
        }
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      const targetId = variables.subjectId || variables.categoryId;
      showFeedback.success("Subject updated successfully!");
      queryClient.invalidateQueries({
        queryKey: ["categoryDetail", targetId],
      });
      queryClient.invalidateQueries({
        queryKey: ["subjectDetail", targetId],
      });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
    },
    onError: (err: any) => {
      showFeedback.error(err.response?.data?.message || "Failed to update subject.");
    },
  });
}

export const useUpdateSubject = useUpdateCategory;
