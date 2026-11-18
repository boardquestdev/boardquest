import React from "react";
import { TableRow, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { SubjectTableSkeletonProps } from "./types";

export function SubjectTableSkeleton({ rowCount = 5 }: SubjectTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent">
          {/* Checkbox skeleton */}
          <TableCell className="w-10 px-4 py-2.5">
            <Skeleton className="size-4 rounded" />
          </TableCell>
          {/* Subject info */}
          <TableCell className="py-2.5 px-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-8 rounded-lg shrink-0" />
              <Skeleton className="h-4 w-32 sm:w-44 rounded" />
            </div>
          </TableCell>
          {/* Modules count */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-20 rounded-full" />
          </TableCell>
          {/* Questions count */}
          <TableCell className="hidden md:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-24 rounded-full" />
          </TableCell>
          {/* Last updated */}
          <TableCell className="hidden lg:table-cell py-2.5 px-4">
            <Skeleton className="h-3.5 w-20 rounded" />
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

export default SubjectTableSkeleton;
