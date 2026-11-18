import { useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  type RowSelectionState,
} from "@tanstack/react-table";
import type { Question } from "@/types/question";
import { getSubjectQuestionsColumns } from "./columns";

export interface UseSubjectQuestionsTableOptions {
  questions: Question[];
  selectedQuestionIds?: string[];
  currentUserId?: string;
  currentUserRole?: string;
  onSelectAll?: (checked: boolean) => void;
  onSelectQuestion?: (id: string, checked: boolean) => void;
  onViewQuestion?: (id: string) => void;
  onEditQuestion?: (id: string) => void;
  onDeleteQuestion?: (id: string) => void;
  onParaphraseQuestion?: (question: Question) => void;
}

export function useSubjectQuestionsTable({
  questions,
  selectedQuestionIds = [],
  currentUserId,
  currentUserRole,
  onSelectAll,
  onSelectQuestion,
  onViewQuestion,
  onEditQuestion,
  onDeleteQuestion,
  onParaphraseQuestion,
}: UseSubjectQuestionsTableOptions) {
  const rowSelection: RowSelectionState = useMemo(() => {
    const state: RowSelectionState = {};
    selectedQuestionIds.forEach((id) => {
      state[id] = true;
    });
    return state;
  }, [selectedQuestionIds]);

  const columns = useMemo(
    () =>
      getSubjectQuestionsColumns({
        currentUserId,
        currentUserRole,
        onViewQuestion,
        onEditQuestion,
        onDeleteQuestion,
        onParaphraseQuestion,
      }),
    [
      currentUserId,
      currentUserRole,
      onViewQuestion,
      onEditQuestion,
      onDeleteQuestion,
      onParaphraseQuestion,
    ]
  );

  const table = useReactTable({
    data: questions,
    columns,
    state: {
      rowSelection,
    },
    enableRowSelection: true,
    getRowId: (row) => row.id,
    onRowSelectionChange: (updaterOrValue) => {
      const next =
        typeof updaterOrValue === "function"
          ? updaterOrValue(rowSelection)
          : updaterOrValue;

      if (onSelectAll && Object.keys(next).length === 0) {
        onSelectAll(false);
      } else if (onSelectAll && Object.keys(next).length === questions.length) {
        onSelectAll(true);
      } else if (onSelectQuestion) {
        questions.forEach((q) => {
          const wasSelected = Boolean(rowSelection[q.id]);
          const isSelected = Boolean(next[q.id]);
          if (wasSelected !== isSelected) {
            onSelectQuestion(q.id, isSelected);
          }
        });
      }
    },
    getCoreRowModel: getCoreRowModel(),
  });

  return { table };
}
