import React from "react";
import { TableRow, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

interface ReviewTableSkeletonProps {
  rowCount?: number;
}

export function ReviewTableSkeleton({ rowCount = 5 }: ReviewTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent border-b border-foreground/10">
          {/* Checkbox skeleton */}
          <TableCell className="w-10 px-4 py-2.5">
            <Skeleton className="size-4 rounded" />
          </TableCell>
          {/* Question stem */}
          <TableCell className="py-2.5 px-4">
            <div className="space-y-1.5 min-w-0 max-w-[480px]">
              <Skeleton className="h-3.5 w-5/6 rounded" />
              <div className="flex items-center gap-1.5 pt-0.5">
                <Skeleton className="h-4 w-18 rounded" />
                <Skeleton className="h-4 w-20 rounded" />
                <Skeleton className="h-4 w-14 rounded" />
              </div>
            </div>
          </TableCell>
          {/* Submitting author */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <div className="flex items-center gap-2">
              <Skeleton className="size-6 rounded-full shrink-0" />
              <div className="space-y-1">
                <Skeleton className="h-3 w-24 rounded" />
                <Skeleton className="h-2.5 w-16 rounded" />
              </div>
            </div>
          </TableCell>
          {/* Type */}
          <TableCell className="hidden lg:table-cell py-2.5 px-4">
            <Skeleton className="h-4 w-20 rounded" />
          </TableCell>
          {/* Difficulty */}
          <TableCell className="hidden md:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-16 rounded-full" />
          </TableCell>
          {/* Status */}
          <TableCell className="hidden md:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-24 rounded-full" />
          </TableCell>
          {/* Actions */}
          <TableCell className="py-2.5 px-4 text-right">
            <div className="flex items-center justify-end">
              <Skeleton className="size-8 rounded" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default ReviewTableSkeleton;
