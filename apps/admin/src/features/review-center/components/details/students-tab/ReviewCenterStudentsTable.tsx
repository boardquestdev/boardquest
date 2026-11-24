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
import type { ReviewCenterStudentsTableProps } from "./studentsTabTypes";
import { useReviewCenterStudentsTable } from "./useReviewCenterStudentsTable";
import { ReviewCenterStudentsTableSkeleton } from "./ReviewCenterStudentsTableSkeleton";
import { ReviewCenterStudentsTableEmpty } from "./ReviewCenterStudentsTableEmpty";
import { ReviewCenterStudentsTableError } from "./ReviewCenterStudentsTableError";

export function ReviewCenterStudentsTable({
  candidates,
  isLoading,
  isError = false,
  onRetry,
  searchTerm = "",
  companyName,
  onSelectCandidateForScores,
  pagination,
  onResetFilters,
}: ReviewCenterStudentsTableProps) {
  const { table } = useReviewCenterStudentsTable({
    candidates,
    onSelectCandidateForScores,
  });

  return (
    <TooltipProvider delayDuration={150}>
      <Frame variant="default" className="w-full p-0 rounded-none border-none">
        <FramePanel className="p-0">
          {isError ? (
            <ReviewCenterStudentsTableError onRetry={onRetry} />
          ) : !isLoading && candidates.length === 0 ? (
            <ReviewCenterStudentsTableEmpty
              searchTerm={searchTerm}
              companyName={companyName}
              onResetFilters={onResetFilters}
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
                        const isActions = header.id === "actions";
                        const isMetaCol =
                          header.id !== "name" && header.id !== "actions";

                        return (
                          <TableHead
                            key={header.id}
                            className={cn(
                              "h-9 py-2 px-4 text-xs font-semibold text-muted-foreground select-none",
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
                    <ReviewCenterStudentsTableSkeleton rowCount={5} />
                  ) : (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        className="hover:bg-muted/40 transition-colors group border-b border-foreground/10"
                      >
                        {row.getVisibleCells().map((cell) => {
                          const isActions = cell.column.id === "actions";
                          const isMetaCol =
                            cell.column.id !== "name" &&
                            cell.column.id !== "actions";

                          return (
                            <TableCell
                              key={cell.id}
                              className={cn(
                                "py-2.5 px-4 text-xs",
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

export default ReviewCenterStudentsTable;
