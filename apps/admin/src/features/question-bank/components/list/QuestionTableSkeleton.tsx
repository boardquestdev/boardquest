import React from "react";
import { TableRow, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

interface QuestionTableSkeletonProps {
  rowCount?: number;
}

export function QuestionTableSkeleton({ rowCount = 5 }: QuestionTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent border-b border-foreground/10">
          {/* Checkbox skeleton */}
          <TableCell className="w-10 px-4 py-2.5">
            <Skeleton className="size-4 rounded" />
          </TableCell>
          {/* Question stem & tags */}
          <TableCell className="py-2.5 px-4">
            <div className="space-y-1.5 min-w-0 max-w-[500px]">
              <Skeleton className="h-3.5 w-4/5 rounded" />
              <div className="flex items-center gap-1.5 pt-0.5">
                <Skeleton className="h-4 w-18 rounded" />
                <Skeleton className="h-4 w-24 rounded" />
                <Skeleton className="h-4 w-14 rounded" />
              </div>
            </div>
          </TableCell>
          {/* Type */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <Skeleton className="h-3.5 w-20 rounded" />
          </TableCell>
          {/* Difficulty */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-16 rounded-full" />
          </TableCell>
          {/* Status */}
          <TableCell className="hidden md:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-20 rounded-full" />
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

export default QuestionTableSkeleton;
