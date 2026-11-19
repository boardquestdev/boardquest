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
import type { SubjectTopicsTableProps } from "./types";
import { useSubjectTopicsTable } from "./useSubjectTopicsTable";
import { SubjectTopicsSkeleton } from "./SubjectTopicsSkeleton";
import { SubjectTopicsEmpty } from "./SubjectTopicsEmpty";
import { SubjectTopicsError } from "./SubjectTopicsError";

export function SubjectTopicsTable({
  topics,
  isLoading,
  isError = false,
  onRetry,
  selectedTopicIds = [],
  onSelectAll,
  onSelectTopic,
  onViewQuestions,
  onEditTopic,
  onDeleteTopic,
  canManage = false,
  categoryName,
  pagination,
  onResetFilters,
  onAddTopic,
}: SubjectTopicsTableProps) {
  const { table } = useSubjectTopicsTable({
    topics,
    selectedTopicIds,
    canManage,
    categoryName,
    onSelectAll,
    onSelectTopic,
    onViewQuestions,
    onEditTopic,
    onDeleteTopic,
  });

  return (
    <TooltipProvider delayDuration={150}>
      <Frame variant="default" className="w-full p-0 rounded-none border-none">
        <FramePanel className="p-0">
          {isError ? (
            <SubjectTopicsError onRetry={onRetry} />
          ) : !isLoading && topics.length === 0 ? (
            <SubjectTopicsEmpty
              onResetFilters={onResetFilters}
              onAddTopic={onAddTopic}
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
                        const isMetaCol =
                          header.id === "subject" ||
                          header.id === "questionCount" ||
                          header.id === "createdAt";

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
                    <SubjectTopicsSkeleton rowCount={5} />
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
                            cell.column.id === "subject" ||
                            cell.column.id === "questionCount" ||
                            cell.column.id === "createdAt";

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

export default SubjectTopicsTable;
