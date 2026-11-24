import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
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
import type { Question } from "@/types/question";
import { getQuestionColumns } from "./columns";
import { QuestionTableSkeleton } from "./QuestionTableSkeleton";
import { QuestionTableEmpty } from "./QuestionTableEmpty";
import { QuestionTableError } from "./QuestionTableError";

export interface QuestionTableProps {
  questions: Question[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onView?: (id: string) => void;
  onDelete?: (id: string) => void;
  onParaphrase?: (question: Question) => void;
  onSubmitForReview?: (id: string) => void;
  rowSelection: Record<string, boolean>;
  onRowSelectionChange: React.Dispatch<
    React.SetStateAction<Record<string, boolean>>
  >;
  currentUserId?: string;
  currentUserRole?: string;
  pagination?: React.ReactNode;
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
  showSubjectBadge?: boolean;
}

export function QuestionTable({
  questions,
  isLoading,
  isError = false,
  onRetry,
  onView,
  onDelete,
  onParaphrase,
  onSubmitForReview,
  rowSelection,
  onRowSelectionChange,
  currentUserId,
  currentUserRole,
  pagination,
  onResetFilters,
  hasActiveFilters = false,
  showSubjectBadge = true,
}: QuestionTableProps) {
  const navigate = useNavigate();

  const columns = useMemo(
    () =>
      getQuestionColumns({
        currentUserId,
        currentUserRole,
        onView,
        onDelete,
        onParaphrase,
        onSubmitForReview,
        navigate,
        showSubjectBadge,
      }),
    [
      currentUserId,
      currentUserRole,
      onView,
      onDelete,
      onParaphrase,
      onSubmitForReview,
      navigate,
      showSubjectBadge,
    ]
  );

  const table = useReactTable({
    data: questions,
    columns,
    state: {
      rowSelection,
    },
    onRowSelectionChange: onRowSelectionChange,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  });

  return (
    <TooltipProvider delayDuration={150}>
      <Frame variant="default" className="w-full p-0 rounded-none border-none font-sans">
        <FramePanel className="p-0">
          {isError ? (
            <QuestionTableError onRetry={onRetry} />
          ) : !isLoading && questions.length === 0 ? (
            <QuestionTableEmpty
              onResetFilters={onResetFilters}
              hasActiveFilters={hasActiveFilters}
            />
          ) : (
            <div className="overflow-x-auto w-full">
              <Table className="w-full text-left text-xs">
                <TableHeader className="bg-muted/40">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow
                      key={headerGroup.id}
                      className="hover:bg-transparent border-b border-foreground/10"
                    >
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
                    <QuestionTableSkeleton rowCount={5} />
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

export default QuestionTable;
