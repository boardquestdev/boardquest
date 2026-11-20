import React from "react";
import { TableRow, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { SubjectQuestionsSkeletonProps } from "./types";

export function SubjectQuestionsSkeleton({
  rowCount = 5,
}: SubjectQuestionsSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent">
          {/* Checkbox skeleton */}
          <TableCell className="w-10 px-4 py-3">
            <Skeleton className="size-4 rounded" />
          </TableCell>
          {/* Question stem */}
          <TableCell className="py-3 px-4">
            <div className="space-y-2 min-w-0 max-w-[480px]">
              <Skeleton className="h-4 w-5/6 rounded" />
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-4 w-20 rounded" />
                <Skeleton className="h-4 w-16 rounded" />
              </div>
            </div>
          </TableCell>
          {/* Type */}
          <TableCell className="hidden sm:table-cell py-3 px-4">
            <Skeleton className="h-4 w-24 rounded" />
          </TableCell>
          {/* Difficulty */}
          <TableCell className="hidden sm:table-cell py-3 px-4">
            <Skeleton className="h-5 w-16 rounded-full" />
          </TableCell>
          {/* Status */}
          <TableCell className="hidden md:table-cell py-3 px-4">
            <Skeleton className="h-5 w-20 rounded-full" />
          </TableCell>
          {/* Actions */}
          <TableCell className="py-3 px-4 text-right">
            <div className="flex items-center justify-end">
              <Skeleton className="size-8 rounded" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default SubjectQuestionsSkeleton;
