import { useEffect, useMemo, useState } from "react";
import {
  type SortingState,
  type RowSelectionState,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Crown } from "lucide-react";
import type { RankTier } from "../../types/types";
import { GameDataGrid } from "../GameDataGrid";
import { getRankColumns } from "./columns";

interface RanksTableProps {
  ranks: RankTier[];
  isLoading: boolean;
  hasActiveFilters: boolean;
  selectedRankIds?: string[];
  onSelectAll?: (selected: boolean) => void;
  onSelectRank?: (rankId: string, selected: boolean) => void;
  onResetFilters: () => void;
  onAddRank: () => void;
  onViewRank: (rank: RankTier) => void;
  onEditRank: (rank: RankTier) => void;
  onDeleteRank: (rank: RankTier) => void;
  onToggleRankActive: (id: string) => void;
  onInspectStudents: (rank: RankTier) => void;
  pagination?: React.ReactNode;
}

export default function RanksTable({
  ranks,
  isLoading,
  hasActiveFilters,
  selectedRankIds = [],
  onSelectAll,
  onSelectRank,
  onResetFilters,
  onAddRank,
  onViewRank,
  onEditRank,
  onDeleteRank,
  onToggleRankActive,
  onInspectStudents,
  pagination,
}: RanksTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  useEffect(() => {
    const nextSelection: RowSelectionState = {};
    for (const id of selectedRankIds) {
      nextSelection[id] = true;
    }
    setRowSelection(nextSelection);
  }, [selectedRankIds]);

  const columns = useMemo(
    () =>
      getRankColumns({
        onSelectAll,
        onSelectRank,
        onViewRank,
        onEditRank,
        onDeleteRank,
        onToggleRankActive,
        onInspectStudents,
      }),
    [
      onSelectAll,
      onSelectRank,
      onViewRank,
      onEditRank,
      onDeleteRank,
      onToggleRankActive,
      onInspectStudents,
    ]
  );

  const table = useReactTable({
    data: ranks,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(rowSelection) : updater;
      setRowSelection(next);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row) => row.id,
  });

  return (
    <GameDataGrid
      table={table}
      isLoading={isLoading}
      isEmpty={ranks.length === 0}
      primaryColumnId="title"
      hiddenMobileColumnIds={["studentCount"]}
      hiddenTabletColumnIds={["perks"]}
      skeletonWidths={["w-24", "w-16", "w-28", "w-24", "w-20"]}
      emptyIcon={<Crown className="size-4" aria-hidden="true" />}
      emptyTitle={
        hasActiveFilters
          ? "No Matching Rank Tiers Found"
          : "No Rank Progression Created Yet"
      }
      emptyDescription={
        hasActiveFilters
          ? "No rank tiers match your current search and filter criteria."
          : "Create your first aspirant rank tier to configure level progression."
      }
      hasActiveFilters={hasActiveFilters}
      onResetFilters={onResetFilters}
      emptyCreateLabel="Create Rank Tier"
      onEmptyCreate={onAddRank}
      onRowClick={onViewRank}
      pagination={pagination}
    />
  );
}
