import React from "react";
import { flexRender } from "@tanstack/react-table";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Frame, FramePanel } from "@/components/reui/frame";
import { cn } from "@/lib/utils";
import type { UserTableProps } from "./types";
import { useUserTable } from "./useUserTable";
import { UserTableSkeleton } from "./UserTableSkeleton";
import { UserTableEmpty } from "./UserTableEmpty";
import { UserTableError } from "./UserTableError";

export function UserTable({
  users,
  isLoading,
  isError = false,
  onRetry,
  currentUserRole,
  currentUserId,
  selectedUserIds = [],
  onSelectAll,
  onSelectUser,
  onToggleStatus,
  onViewUser,
  pagination,
  activeTab = "internal",
  onResetFilters,
}: UserTableProps) {
  const isExternal = activeTab === "external";

  const { table } = useUserTable({
    users,
    selectedUserIds,
    currentUserRole,
    currentUserId,
    onSelectAll,
    onSelectUser,
    onViewUser,
    onToggleStatus,
  });

  return (
    <TooltipProvider delayDuration={150}>
      <Frame variant="default" className="w-full p-0 rounded-none border-none">
        <FramePanel className="p-0">
          {isError ? (
            <UserTableError onRetry={onRetry} />
          ) : !isLoading && users.length === 0 ? (
            <UserTableEmpty
              isExternal={isExternal}
              onResetFilters={onResetFilters}
            />
          ) : (
            <div className="overflow-x-auto w-full">
              <Table className="w-full text-left text-xs">
                <TableHeader className="bg-muted/40">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-foreground/10">
                      {headerGroup.headers.map((header) => {
                        const isSelect = header.id === "select";
                        const isActions = header.id === "actions";
                        const isMetaCol =
                          header.id !== "select" &&
                          header.id !== "name" &&
                          header.id !== "actions";

                        return (
                          <TableHead
                            key={header.id}
                            className={cn(
                              "h-9 py-2 px-4 text-xs font-semibold text-muted-foreground select-none",
                              isSelect && "w-10 px-4",
                              isActions && "text-right",
                              isMetaCol && "hidden sm:table-cell"
                            )}
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </TableHead>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody className="divide-y divide-foreground/10">
                  {isLoading ? (
                    <UserTableSkeleton rowCount={5} />
                  ) : (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() ? "selected" : undefined}
                        className={cn(
                          "hover:bg-muted/40 transition-colors group border-b border-foreground/10",
                          row.getIsSelected() && "bg-muted/40"
                        )}
                      >
                        {row.getVisibleCells().map((cell) => {
                          const isSelect = cell.column.id === "select";
                          const isActions = cell.column.id === "actions";
                          const isMetaCol =
                            cell.column.id !== "select" &&
                            cell.column.id !== "name" &&
                            cell.column.id !== "actions";

                          return (
                            <TableCell
                              key={cell.id}
                              className={cn(
                                "py-2.5 px-4 text-xs",
                                isSelect && "w-10 px-4",
                                isActions && "text-right",
                                isMetaCol && "hidden sm:table-cell"
                              )}
                            >
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Integrated Pagination Footer */}
          {pagination}
        </FramePanel>
      </Frame>
    </TooltipProvider>
  );
}

export default UserTable;
export const FacultyTable = UserTable;
