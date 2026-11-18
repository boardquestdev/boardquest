import { useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  type RowSelectionState,
} from "@tanstack/react-table";
import type { Topic } from "@/features/question-bank";
import { getSubjectTopicsColumns } from "./columns";

export interface UseSubjectTopicsTableOptions {
  topics: Topic[];
  selectedTopicIds?: string[];
  canManage?: boolean;
  categoryName?: string;
  onSelectAll?: (checked: boolean) => void;
  onSelectTopic?: (id: string, checked: boolean) => void;
  onViewQuestions?: (topic: Topic) => void;
  onEditTopic?: (topic: Topic) => void;
  onDeleteTopic?: (topic: Topic) => void;
}

export function useSubjectTopicsTable({
  topics,
  selectedTopicIds = [],
  canManage = false,
  categoryName,
  onSelectAll,
  onSelectTopic,
  onViewQuestions,
  onEditTopic,
  onDeleteTopic,
}: UseSubjectTopicsTableOptions) {
  const rowSelection: RowSelectionState = useMemo(() => {
    const state: RowSelectionState = {};
    selectedTopicIds.forEach((id) => {
      state[id] = true;
    });
    return state;
  }, [selectedTopicIds]);

  const columns = useMemo(
    () =>
      getSubjectTopicsColumns({
        categoryName,
        canManage,
        onViewQuestions,
        onEditTopic,
        onDeleteTopic,
      }),
    [
      categoryName,
      canManage,
      onViewQuestions,
      onEditTopic,
      onDeleteTopic,
    ]
  );

  const table = useReactTable({
    data: topics,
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
      } else if (onSelectAll && Object.keys(next).length === topics.length) {
        onSelectAll(true);
      } else if (onSelectTopic) {
        topics.forEach((topic) => {
          const wasSelected = Boolean(rowSelection[topic.id]);
          const isSelected = Boolean(next[topic.id]);
          if (wasSelected !== isSelected) {
            onSelectTopic(topic.id, isSelected);
          }
        });
      }
    },
    getCoreRowModel: getCoreRowModel(),
  });

  return { table };
}
