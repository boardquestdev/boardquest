import React from "react";
import { TableRow, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export interface EncodingTableSkeletonProps {
  rowCount?: number;
}

export function EncodingTableSkeleton({ rowCount = 5 }: EncodingTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <TableRow
          key={index}
          className="hover:bg-transparent border-b border-foreground/10"
        >
          {/* Chevron */}
          <TableCell className="w-10 px-4 py-3 text-center">
            <Skeleton className="size-4 rounded" />
          </TableCell>

          {/* Subject */}
          <TableCell className="py-3 px-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-md shrink-0" />
              <div className="space-y-1 min-w-0">
                <Skeleton className="h-3.5 w-36 rounded" />
                <Skeleton className="h-2.5 w-24 rounded" />
              </div>
            </div>
          </TableCell>

          {/* Assigned Teachers */}
          <TableCell className="hidden sm:table-cell py-3 px-4">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                <Skeleton className="size-6 rounded-full" />
                <Skeleton className="size-6 rounded-full" />
              </div>
              <Skeleton className="h-4 w-16 rounded" />
            </div>
          </TableCell>

          {/* Total Quota Progress */}
          <TableCell className="py-3 px-4">
            <div className="space-y-1.5 max-w-[200px]">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-16 rounded" />
                <Skeleton className="h-3 w-8 rounded" />
              </div>
              <Skeleton className="h-2 w-full rounded" />
            </div>
          </TableCell>

          {/* Quality Breakdown */}
          <TableCell className="hidden md:table-cell py-3 px-4">
            <div className="flex items-center gap-1.5">
              <Skeleton className="h-4 w-16 rounded" />
              <Skeleton className="h-4 w-16 rounded" />
            </div>
          </TableCell>

          {/* Status */}
          <TableCell className="hidden sm:table-cell py-3 px-4">
            <Skeleton className="h-5 w-20 rounded-full" />
          </TableCell>

          {/* Earliest Deadline */}
          <TableCell className="hidden lg:table-cell py-3 px-4">
            <Skeleton className="h-3.5 w-24 rounded" />
          </TableCell>

          {/* Actions */}
          <TableCell className="py-3 px-4 text-right">
            <div className="flex items-center justify-end">
              <Skeleton className="size-7 rounded" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default EncodingTableSkeleton;
