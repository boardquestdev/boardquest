import { TableRow, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReviewCenterStudentsTableSkeletonProps } from "./studentsTabTypes";

export function ReviewCenterStudentsTableSkeleton({
  rowCount = 5,
}: ReviewCenterStudentsTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent border-b border-foreground/10">
          {/* Candidate profile */}
          <TableCell className="py-2.5 px-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-8 rounded-full shrink-0" />
              <div className="space-y-1.5 min-w-0">
                <Skeleton className="h-3.5 w-28 sm:w-36 rounded" />
                <Skeleton className="h-2.5 w-36 sm:w-48 rounded" />
              </div>
            </div>
          </TableCell>
          {/* School Year */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-24 rounded-full" />
          </TableCell>
          {/* Game Status */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-28 rounded-full" />
          </TableCell>
          {/* Enrollment Status */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
            <Skeleton className="h-5 w-20 rounded-full" />
          </TableCell>
          {/* Enrolled Date */}
          <TableCell className="hidden sm:table-cell py-2.5 px-4">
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

export default ReviewCenterStudentsTableSkeleton;
