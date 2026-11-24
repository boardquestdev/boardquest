import { Badge } from "@/components/reui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReviewCenterRepresentative } from "../types/types";
import { useReviewCenterCandidates } from "../api/useReviewCenter";
import ReviewCenterEmptyState from "./ReviewCenterEmptyState";
import { ReviewCenterTableActionsDropdown } from "./ReviewCenterTableActionsDropdown";

interface ReviewCenterTableProps {
  items: ReviewCenterRepresentative[];
  isLoading: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onView: (item: ReviewCenterRepresentative) => void;
  onViewDetails?: (item: ReviewCenterRepresentative) => void;
  pagination?: React.ReactNode;
}

function ReviewCenterStudentCountCell({
  reviewCenterId,
  studentsCount,
}: {
  reviewCenterId: string;
  studentsCount?: number;
}) {
  const { data: candidatesData, isLoading } = useReviewCenterCandidates(
    studentsCount === undefined ? reviewCenterId : undefined,
  );

  const count =
    studentsCount !== undefined
      ? studentsCount
      : (candidatesData?.candidates?.length ?? candidatesData?.total ?? 0);

  if (studentsCount === undefined && isLoading) {
    return <Skeleton className="h-5 w-20 rounded-md bg-muted" />;
  }

  return (
    <div className="flex items-center gap-1.5">
      <Badge
        variant="secondary"
        className="font-mono text-xs tabular-nums gap-1.5 py-0.5 px-2 font-medium"
      >
        <span>{count}</span>
      </Badge>
    </div>
  );
}

export default function ReviewCenterTable({
  items,
  isLoading,
  hasActiveFilters,
  onResetFilters,
  onView,
  onViewDetails,
  pagination,
}: ReviewCenterTableProps) {
  const getInitials = (name?: string) => {
    if (!name) return "RC";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="overflow-x-auto w-full">
        <Table className="w-full text-left border-collapse">
          <TableHeader className="bg-muted/40 border-b border-foreground/10">
            <TableRow className="border-b border-foreground/10 hover:bg-transparent">
              <TableHead className="py-3 px-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Review Center / Organization
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Representative
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                # Students Enrolled
              </TableHead>
              <TableHead className="py-3 px-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right h-auto">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-foreground/10">
            {Array.from({ length: 5 }).map((_, idx) => (
              <TableRow key={idx} className="hover:bg-transparent">
                <TableCell className="py-3 px-4">
                  <div className="flex items-center gap-2.5">
                    <Skeleton className="size-7 rounded-md bg-muted" />
                    <Skeleton className="h-3.5 w-36 bg-muted" />
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="flex items-center gap-2.5">
                    <Skeleton className="size-7 rounded-full bg-muted" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-32 bg-muted" />
                      <Skeleton className="h-2.5 w-24 bg-muted" />
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <Skeleton className="h-5 w-20 rounded-md bg-muted" />
                </TableCell>
                <TableCell className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end">
                    <Skeleton className="size-8 rounded-md bg-muted" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <ReviewCenterEmptyState
        hasActiveFilters={hasActiveFilters}
        onResetFilters={onResetFilters}
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto w-full">
        <Table className="w-full text-left border-collapse">
          <TableHeader className="bg-muted/40 border-b border-foreground/10">
            <TableRow className="border-b border-foreground/10 hover:bg-transparent">
              <TableHead className="py-3 px-4 text-[10px] font-bold tracking-wider text-muted-foreground h-auto">
                Organization
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold tracking-wider text-muted-foreground h-auto">
                Representative
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold tracking-wider text-muted-foreground h-auto">
                Students
              </TableHead>
              <TableHead className="py-3 px-4 text-[10px] font-bold tracking-wider text-muted-foreground text-right h-auto"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-foreground/10">
            {items.map((item) => (
              <TableRow
                key={item.id}
                onClick={() => onView(item)}
                className="hover:bg-muted/40 transition-colors group border-b border-foreground/10 last:border-b-0 cursor-pointer"
              >
                {/* Review Center / Organization (Column 1) */}
                <TableCell className="py-2.5 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="size-7 rounded-md bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-[10px] shrink-0 shadow-2xs">
                      {getInitials(item.companyName)}
                    </div>
                    <span
                      className="text-xs font-bold text-foreground group-hover:text-primary transition-colors truncate max-w-[200px] md:max-w-[260px]"
                      title={item.companyName}
                    >
                      {item.companyName}
                    </span>
                  </div>
                </TableCell>

                {/* Representative (Column 2) */}
                <TableCell className="py-2.5 px-3">
                  <div className="flex items-center gap-2.5">
                    <div className="size-7 rounded-full bg-muted border border-border text-foreground flex items-center justify-center font-semibold text-[10px] shrink-0">
                      {getInitials(item.name)}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span
                        className="text-xs font-semibold text-foreground truncate max-w-[180px]"
                        title={item.name}
                      >
                        {item.name}
                      </span>
                      <span
                        className="text-[10px] text-muted-foreground font-normal truncate max-w-[180px]"
                        title={item.email}
                      >
                        {item.email}
                      </span>
                    </div>
                  </div>
                </TableCell>

                {/* # Students Enrolled (Column 3) */}
                <TableCell className="py-2.5 px-3">
                  <ReviewCenterStudentCountCell
                    reviewCenterId={item.id}
                    studentsCount={item.studentsCount}
                  />
                </TableCell>

                {/* Actions (Column 4) */}
                <TableCell className="py-2.5 px-4 text-right">
                  <ReviewCenterTableActionsDropdown
                    item={item}
                    onView={onViewDetails || onView}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pagination}
    </>
  );
}
