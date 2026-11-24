import { useState, useMemo } from "react";
import {
  type SortingState,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { ReviewCenterCandidateItem } from "../../../api/useReviewCenter";
import { getReviewCenterStudentsColumns } from "./columns";

export interface UseReviewCenterStudentsTableOptions {
  candidates: ReviewCenterCandidateItem[];
  onSelectCandidateForScores: (candidate: ReviewCenterCandidateItem) => void;
}

export function useReviewCenterStudentsTable({
  candidates,
  onSelectCandidateForScores,
}: UseReviewCenterStudentsTableOptions) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo(
    () =>
      getReviewCenterStudentsColumns({
        onSelectCandidateForScores,
      }),
    [onSelectCandidateForScores]
  );

  const table = useReactTable({
    data: candidates,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row) => row.id,
  });

  return {
    table,
    columns,
    sorting,
    setSorting,
  };
}

export default useReviewCenterStudentsTable;
