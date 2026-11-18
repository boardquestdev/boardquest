import { useState, useEffect, useMemo } from "react";
import {
  type SortingState,
  type RowSelectionState,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { Category } from "../../api/useCategories";
import { getSubjectTableColumns } from "./columns";

export interface UseSubjectTableOptions {
  subjects: Category[];
  selectedSubjectIds?: string[];
  canManage?: boolean;
  onSelectAll?: (selected: boolean) => void;
  onSelectSubject?: (subjectId: string, selected: boolean) => void;
  onEdit?: (subject: Category) => void;
  onDelete?: (subject: Category) => void;
  onViewDetails?: (subject: Category) => void;
  onViewTopics?: (subject: Category) => void;
}

export function useSubjectTable({
  subjects,
  selectedSubjectIds = [],
  canManage = false,
  onSelectAll,
  onSelectSubject,
  onEdit,
  onDelete,
  onViewDetails,
  onViewTopics,
}: UseSubjectTableOptions) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  // Synchronize internal rowSelection state with parent selectedSubjectIds
  useEffect(() => {
    const nextSelection: RowSelectionState = {};
    for (const id of selectedSubjectIds) {
      nextSelection[id] = true;
    }
    setRowSelection(nextSelection);
  }, [selectedSubjectIds]);

  const columns = useMemo(
    () =>
      getSubjectTableColumns({
        canManage,
        onSelectAll,
        onSelectSubject,
        onEdit,
        onDelete,
        onViewDetails,
        onViewTopics,
      }),
    [
      canManage,
      onSelectAll,
      onSelectSubject,
      onEdit,
      onDelete,
      onViewDetails,
      onViewTopics,
    ]
  );

  const table = useReactTable({
    data: subjects,
    columns,
    state: {
      sorting,
      rowSelection,
    },
    onSortingChange: setSorting,
    onRowSelectionChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(rowSelection) : updater;
      setRowSelection(next);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableRowSelection: Boolean(canManage),
    getRowId: (row) => row.id || row._id || "",
  });

  return {
    table,
    columns,
    sorting,
    setSorting,
    rowSelection,
    setRowSelection,
  };
}
