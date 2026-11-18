import React from "react";
import { TableRow, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserTableSkeletonProps } from "./types";

export function UserTableSkeleton({ rowCount = 5 }: UserTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent">
          {/* Checkbox skeleton */}
          <TableCell className="w-10 px-4 py-2.5">
            <Skeleton className="size-4 rounded" />
          </TableCell>
          {/* User profile */}
          <TableCell className="py-2.5 px-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-8 rounded-full shrink-0" />
              <div className="space-y-1.5 min-w-0">
                <Skeleton className="h-3.5 w-28 sm:w-36 rounded" />
                <Skeleton className="h-2.5 w-36 sm:w-48 rounded" />
              </div>
            </div>
          </TableCell>
          {/* Role */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-24 rounded-full" />
          </TableCell>
          {/* Status */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-20 rounded-full" />
          </TableCell>
          {/* Last active */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <Skeleton className="h-3.5 w-16 rounded" />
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
