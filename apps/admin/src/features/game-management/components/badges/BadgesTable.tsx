import { useEffect, useMemo, useState } from "react";
import {
  type SortingState,
  type RowSelectionState,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Award } from "lucide-react";
import type { GameBadge } from "../../types/types";
import { GameDataGrid } from "../GameDataGrid";
import { getBadgeColumns } from "./columns";

interface BadgesTableProps {
  badges: GameBadge[];
  isLoading: boolean;
  hasActiveFilters: boolean;
  selectedBadgeIds?: string[];
  onSelectAll?: (selected: boolean) => void;
  onSelectBadge?: (badgeId: string, selected: boolean) => void;
  imageErrorUrls: Record<string, boolean>;
  onImageError: (url?: string | null) => void;
  onResetFilters: () => void;
  onAddBadge: () => void;
  onViewBadge: (badge: GameBadge) => void;
  onEditBadge: (badge: GameBadge) => void;
  onDeleteBadge: (id: string) => void;
  onToggleActive: (id: string) => void;
  pagination?: React.ReactNode;
}

export default function BadgesTable({
  badges,
  isLoading,
  hasActiveFilters,
  selectedBadgeIds = [],
  onSelectAll,
  onSelectBadge,
  imageErrorUrls,
  onImageError,
  onResetFilters,
  onAddBadge,
  onViewBadge,
  onEditBadge,
  onDeleteBadge,
  onToggleActive,
  pagination,
}: BadgesTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  useEffect(() => {
    const nextSelection: RowSelectionState = {};
    for (const id of selectedBadgeIds) {
      nextSelection[id] = true;
    }
    setRowSelection(nextSelection);
  }, [selectedBadgeIds]);

  const columns = useMemo(
    () =>
      getBadgeColumns({
        imageErrorUrls,
        onImageError,
        onSelectAll,
        onSelectBadge,
        onViewBadge,
        onEditBadge,
        onDeleteBadge,
        onToggleActive,
      }),
    [
      imageErrorUrls,
      onImageError,
      onSelectAll,
      onSelectBadge,
      onViewBadge,
      onEditBadge,
      onDeleteBadge,
      onToggleActive,
    ]
  );

  const table = useReactTable({
    data: badges,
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
      isEmpty={badges.length === 0}
      primaryColumnId="name"
      hiddenMobileColumnIds={["unlockedCount"]}
      hiddenTabletColumnIds={["unlockCondition"]}
      skeletonWidths={["w-20", "w-20", "w-14", "w-28", "w-20", "w-20"]}
      emptyIcon={<Award className="size-4" aria-hidden="true" />}
      emptyTitle={
        hasActiveFilters ? "No Matching Badges Found" : "No Badges Created Yet"
      }
      emptyDescription={
        hasActiveFilters
          ? "No badges match your current search and filter criteria."
          : "Create your first gamified achievement badge to reward student progress."
      }
      hasActiveFilters={hasActiveFilters}
      onResetFilters={onResetFilters}
      emptyCreateLabel="Add Badge"
      onEmptyCreate={onAddBadge}
      onRowClick={onViewBadge}
      pagination={pagination}
    />
  );
}
