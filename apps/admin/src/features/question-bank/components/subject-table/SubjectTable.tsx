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
import type { SubjectTableProps } from "./types";
import { useSubjectTable } from "./useSubjectTable";
import { SubjectTableSkeleton } from "./SubjectTableSkeleton";
import { SubjectTableEmpty } from "./SubjectTableEmpty";
import { SubjectTableError } from "./SubjectTableError";

export function SubjectTable({
  subjects,
  isLoading,
  isError = false,
  onRetry,
  canManage = false,
  selectedSubjectIds = [],
  onSelectAll,
  onSelectSubject,
  onEdit,
  onDelete,
  onViewDetails,
  onViewTopics,
  pagination,
  onResetFilters,
  onAddSubject,
}: SubjectTableProps) {
  const { table } = useSubjectTable({
    subjects,
    selectedSubjectIds,
    canManage,
    onSelectAll,
    onSelectSubject,
    onEdit,
    onDelete,
    onViewDetails,
    onViewTopics,
  });

  return (
    <TooltipProvider delayDuration={150}>
      <Frame variant="default" className="w-full p-0 rounded-none border-none">
        <FramePanel className="p-0">
          {isError ? (
            <SubjectTableError onRetry={onRetry} />
          ) : !isLoading && subjects.length === 0 ? (
            <SubjectTableEmpty
              onResetFilters={onResetFilters}
              onAddSubject={onAddSubject}
              canManage={canManage}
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
                        const isModules = header.id === "modulesCount";
                        const isQuestions = header.id === "questionCount";
                        const isUpdated = header.id === "updatedAt";

                        return (
                          <TableHead
                            key={header.id}
                            className={cn(
                              "h-9 py-2 px-4 text-xs font-semibold text-muted-foreground select-none",
                              isSelect && "w-10 px-4",
                              isActions && "text-right",
                              isModules && "hidden sm:table-cell",
                              isQuestions && "hidden md:table-cell",
                              isUpdated && "hidden lg:table-cell"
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
                    <SubjectTableSkeleton rowCount={6} />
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
                          const isModules = cell.column.id === "modulesCount";
                          const isQuestions = cell.column.id === "questionCount";
                          const isUpdated = cell.column.id === "updatedAt";

                          return (
                            <TableCell
                              key={cell.id}
                              className={cn(
                                "py-2.5 px-4 text-xs",
                                isSelect && "w-10 px-4",
                                isActions && "text-right",
                                isModules && "hidden sm:table-cell",
                                isQuestions && "hidden md:table-cell",
                                isUpdated && "hidden lg:table-cell"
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

export default SubjectTable;
