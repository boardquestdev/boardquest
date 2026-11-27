import React from "react";
import { flexRender, type Table as TanStackTable } from "@tanstack/react-table";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface GameDataGridProps<TData> {
  table: TanStackTable<TData>;
  isLoading: boolean;
  isEmpty: boolean;
  skeletonWidths: string[];
  emptyIcon: React.ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  emptyCreateLabel?: string;
  onEmptyCreate?: () => void;
  pagination?: React.ReactNode;
  primaryColumnId: string;
  hiddenMobileColumnIds?: string[];
  hiddenTabletColumnIds?: string[];
  onRowClick?: (row: TData) => void;
}

export function GameDataGrid<TData>({
  table,
  isLoading,
  isEmpty,
  skeletonWidths,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  hasActiveFilters,
  onResetFilters,
  emptyCreateLabel,
  onEmptyCreate,
  pagination,
  primaryColumnId,
  hiddenMobileColumnIds = [],
  hiddenTabletColumnIds = [],
  onRowClick,
}: GameDataGridProps<TData>) {
  const getColVisibilityClass = (colId: string) => {
    if (colId === "select") return "w-10 px-4";
    if (colId === "actions") return "text-right w-14";
    if (colId === primaryColumnId) return "";
    if (hiddenTabletColumnIds.includes(colId)) return "hidden lg:table-cell";
    if (hiddenMobileColumnIds.includes(colId)) return "hidden md:table-cell";
    return "hidden sm:table-cell";
  };

  return (
    <TooltipProvider delayDuration={150}>
      <Frame variant="default" className="w-full p-0 rounded-none border-none">
        <FramePanel className="p-0">
          {!isLoading && isEmpty ? (
            <div className="py-12 px-4">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">{emptyIcon}</EmptyMedia>
                  <EmptyTitle className="text-xs font-semibold">
                    {emptyTitle}
                  </EmptyTitle>
                  <EmptyDescription className="text-xs">
                    {emptyDescription}
                  </EmptyDescription>
                </EmptyHeader>
                {hasActiveFilters && onResetFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onResetFilters}
                    className="cursor-pointer text-xs mt-2"
                  >
                    Reset filters
                  </Button>
                ) : (
                  emptyCreateLabel &&
                  onEmptyCreate && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={onEmptyCreate}
                      className="cursor-pointer text-xs mt-2 gap-1.5 font-medium"
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                      {emptyCreateLabel}
                    </Button>
                  )
                )}
              </Empty>
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <Table className="w-full text-left text-xs">
                <TableHeader className="bg-muted/40">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow
                      key={headerGroup.id}
                      className="hover:bg-transparent border-b border-foreground/10"
                    >
                      {headerGroup.headers.map((header) => (
                        <TableHead
                          key={header.id}
                          className={cn(
                            "h-9 py-2 px-3.5 text-xs font-semibold text-muted-foreground select-none whitespace-nowrap",
                            header.id === primaryColumnId && "px-4",
                            header.id === "actions" && "px-4",
                            getColVisibilityClass(header.id)
                          )}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody className="divide-y divide-foreground/10">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, rowIdx) => (
                      <TableRow key={rowIdx} className="hover:bg-transparent">
                        <TableCell className="w-10 px-4 py-2.5">
                          <Skeleton className="size-4 rounded" />
                        </TableCell>
                        <TableCell className="py-2.5 px-4">
                          <div className="flex items-center gap-3">
                            <Skeleton className="size-8 rounded-lg shrink-0" />
                            <div className="space-y-1.5 min-w-0">
                              <Skeleton className="h-3.5 w-28 sm:w-36 rounded" />
                              <Skeleton className="h-2.5 w-36 sm:w-48 rounded" />
                            </div>
                          </div>
                        </TableCell>
                        {skeletonWidths.map((widthClass, colIdx) => (
                          <TableCell
                            key={colIdx}
                            className="hidden sm:table-cell py-2.5 px-3.5"
                          >
                            <Skeleton className={cn("h-5 rounded-full", widthClass)} />
                          </TableCell>
                        ))}
                        <TableCell className="py-2.5 px-4 text-right">
                          <div className="flex items-center justify-end">
                            <Skeleton className="size-8 rounded" />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() ? "selected" : undefined}
                        onClick={(e) => {
                          if (!onRowClick) return;
                          const target = e.target as HTMLElement | null;
                          if (
                            target?.closest(
                              'button, a, input, [role="checkbox"], [role="menuitem"], [data-slot="checkbox"]'
                            )
                          ) {
                            return;
                          }
                          onRowClick(row.original);
                        }}
                        className={cn(
                          "hover:bg-muted/40 transition-colors group border-b border-foreground/10",
                          onRowClick && "cursor-pointer",
                          row.getIsSelected() && "bg-muted/40"
                        )}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className={cn(
                              "py-2.5 px-3.5 text-xs",
                              cell.column.id === primaryColumnId && "px-4",
                              cell.column.id === "actions" && "px-4",
                              getColVisibilityClass(cell.column.id)
                            )}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
          {pagination}
        </FramePanel>
      </Frame>
    </TooltipProvider>
  );
}
