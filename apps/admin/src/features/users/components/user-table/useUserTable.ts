import { useState, useEffect, useMemo } from "react";
import {
  type SortingState,
  type RowSelectionState,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { UserMember, RoleType } from "@/features/users";
import { isAllowedToManageRole } from "@/features/users/utils/userUtils";
import { getUserTableColumns } from "./columns";

export interface UseUserTableOptions {
  users: UserMember[];
  selectedUserIds?: string[];
  currentUserRole: RoleType;
  currentUserId: string;
  onSelectAll?: (selected: boolean) => void;
  onSelectUser?: (userId: string, selected: boolean) => void;
  onViewUser?: (member: UserMember) => void;
  onToggleStatus: (
    id: string,
    currentStatus: boolean,
    name: string,
    role?: string,
    email?: string
  ) => void;
}

export function useUserTable({
  users,
  selectedUserIds = [],
  currentUserRole,
  currentUserId,
  onSelectAll,
  onSelectUser,
  onViewUser,
  onToggleStatus,
}: UseUserTableOptions) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  // Synchronize internal rowSelection state with parent selectedUserIds
  useEffect(() => {
    const nextSelection: RowSelectionState = {};
    for (const id of selectedUserIds) {
      nextSelection[id] = true;
    }
    setRowSelection(nextSelection);
  }, [selectedUserIds]);

  const columns = useMemo(
    () =>
      getUserTableColumns({
        currentUserRole,
        currentUserId,
        onSelectAll,
        onSelectUser,
        onViewUser,
        onToggleStatus,
      }),
    [
      currentUserRole,
      currentUserId,
      onSelectAll,
      onSelectUser,
      onViewUser,
      onToggleStatus,
    ]
  );

  const table = useReactTable({
    data: users,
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
    enableRowSelection: (row) =>
      row.original.id !== currentUserId &&
      isAllowedToManageRole(currentUserRole, row.original.role) &&
      row.original.employeeId !== "SA-0001",
    getRowId: (row) => row.id,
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
