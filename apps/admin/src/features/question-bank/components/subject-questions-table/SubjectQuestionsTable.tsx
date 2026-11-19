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
import type { SubjectQuestionsTableProps } from "./types";
import { useSubjectQuestionsTable } from "./useSubjectQuestionsTable";
import { SubjectQuestionsSkeleton } from "./SubjectQuestionsSkeleton";
import { SubjectQuestionsEmpty } from "./SubjectQuestionsEmpty";
import { SubjectQuestionsError } from "./SubjectQuestionsError";

export function SubjectQuestionsTable({
  questions,
  isLoading,
  isError = false,
  onRetry,
  selectedQuestionIds = [],
  onSelectAll,
  onSelectQuestion,
  onViewQuestion,
  onEditQuestion,
  onDeleteQuestion,
  onParaphraseQuestion,
  canManage = false,
  currentUserId,
  currentUserRole,
  pagination,
  onResetFilters,
  onAddQuestion,
}: SubjectQuestionsTableProps) {
  const { table } = useSubjectQuestionsTable({
    questions,
    selectedQuestionIds,
    currentUserId,
    currentUserRole,
    onSelectAll,
    onSelectQuestion,
    onViewQuestion,
    onEditQuestion,
    onDeleteQuestion,
    onParaphraseQuestion,
  });

  return (
    <TooltipProvider delayDuration={150}>
      <Frame variant="default" className="w-full p-0 rounded-none border-none">
        <FramePanel className="p-0">
          {isError ? (
            <SubjectQuestionsError onRetry={onRetry} />
          ) : !isLoading && questions.length === 0 ? (
            <SubjectQuestionsEmpty
              onResetFilters={onResetFilters}
              onAddQuestion={onAddQuestion}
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
                          header.id === "type" ||
                          header.id === "difficulty" ||
                          header.id === "status";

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
                    <SubjectQuestionsSkeleton rowCount={5} />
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
                            cell.column.id === "type" ||
                            cell.column.id === "difficulty" ||
                            cell.column.id === "status";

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

export default SubjectQuestionsTable;
