import { useState } from "react";
import {
  Mail,
  Phone,
  Calendar,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { showFeedback } from "@/components/modal";
import type { ReviewCenterRepresentative } from "../types/types";
import ReviewCenterEmptyState from "./ReviewCenterEmptyState";

interface ReviewCenterTableProps {
  items: ReviewCenterRepresentative[];
  isLoading: boolean;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  onView: (item: ReviewCenterRepresentative) => void;
  onEdit: (item: ReviewCenterRepresentative) => void;
  onDelete?: (item: ReviewCenterRepresentative) => void;
  onAddClick?: () => void;
  pagination?: React.ReactNode;
}

export default function ReviewCenterTable({
  items,
  isLoading,
  hasActiveFilters,
  onResetFilters,
  onView,
  onEdit,
  onDelete,
  onAddClick,
  pagination,
}: ReviewCenterTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const getInitials = (name?: string) => {
    if (!name) return "RC";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleCopyEmail = (e: React.MouseEvent, email: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(email);
    setCopiedId(email);
    showFeedback.success("Email copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Recent";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Recent";
    }
  };

  if (isLoading) {
    return (
      <div className="overflow-x-auto w-full">
        <Table className="w-full text-left border-collapse">
          <TableHeader className="bg-muted/40 border-b border-foreground/10">
            <TableRow className="border-b border-foreground/10 hover:bg-transparent">
              <TableHead className="py-3 px-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Institution / Review Center
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Representative
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Contact Details
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Partnership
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
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-8.5 rounded-md bg-muted" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-36 bg-muted" />
                      <Skeleton className="h-2.5 w-20 bg-muted" />
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="space-y-1.5">
                    <Skeleton className="h-3.5 w-28 bg-muted" />
                    <Skeleton className="h-2.5 w-16 bg-muted" />
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-32 bg-muted" />
                    <Skeleton className="h-2.5 w-24 bg-muted" />
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-16 rounded-full bg-muted" />
                    <Skeleton className="h-2.5 w-20 bg-muted" />
                  </div>
                </TableCell>
                <TableCell className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Skeleton className="h-7 w-24 rounded-md bg-muted" />
                    <Skeleton className="size-7 rounded-md bg-muted" />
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
        onAddClick={onAddClick}
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto w-full">
        <Table className="w-full text-left border-collapse">
          <TableHeader className="bg-muted/40 border-b border-foreground/10">
            <TableRow className="border-b border-foreground/10 hover:bg-transparent">
              <TableHead className="py-3 px-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Institution / Review Center
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Representative
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Contact Details
              </TableHead>
              <TableHead className="py-3 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground h-auto">
                Partnership
              </TableHead>
              <TableHead className="py-3 px-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right h-auto">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-foreground/10">
            {items.map((item) => (
              <TableRow
                key={item.id}
                className="hover:bg-muted/30 transition-colors group border-b border-foreground/10 last:border-b-0"
              >
                {/* Review Center / Institution */}
                <TableCell className="py-2.5 px-4">
                  <div
                    className="flex items-center gap-3 cursor-pointer group/center"
                    onClick={() => onView(item)}
                  >
                    <div className="size-8.5 rounded-md bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-xs shadow-2xs shrink-0">
                      {getInitials(item.companyName)}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span
                        className="text-xs font-bold text-foreground group-hover/center:text-primary transition-colors truncate max-w-[200px] md:max-w-[260px]"
                        title={item.companyName}
                      >
                        {item.companyName}
                      </span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[9.5px] font-mono font-medium text-muted-foreground bg-muted px-1.5 py-0.2 rounded border border-border">
                          {item.employeeId || "RC-PARTNER"}
                        </span>
                      </div>
                    </div>
                  </div>
                </TableCell>

                {/* Representative */}
                <TableCell className="py-2.5 px-3">
                  <div className="flex flex-col min-w-0">
                    <span
                      className="text-xs font-semibold text-foreground truncate max-w-[170px]"
                      title={item.name}
                    >
                      {item.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-medium">
                      Representative
                    </span>
                  </div>
                </TableCell>

                {/* Contact Details */}
                <TableCell className="py-2.5 px-3">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs">
                      <Mail
                        className="size-3 text-muted-foreground/70 shrink-0"
                        aria-hidden="true"
                      />
                      <span
                        className="text-[11px] font-medium text-foreground/90 truncate max-w-[150px]"
                        title={item.email}
                      >
                        {item.email}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        type="button"
                        onClick={(e) => handleCopyEmail(e, item.email)}
                        className="h-4 w-4 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                        title="Copy Email"
                        aria-label="Copy Email"
                      >
                        {copiedId === item.email ? (
                          <Check className="size-3 text-emerald-500" aria-hidden="true" />
                        ) : (
                          <Copy className="size-3" aria-hidden="true" />
                        )}
                      </Button>
                    </div>
                    {item.phonenumber && (
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Phone
                          className="size-3 text-muted-foreground/70 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item.phonenumber}</span>
                      </div>
                    )}
                  </div>
                </TableCell>

                {/* Partnership Status & Date */}
                <TableCell className="py-2.5 px-3">
                  <div className="flex flex-col gap-1 items-start">
                    <Badge variant="success-light" className="gap-1">
                      <CheckCircle2 className="size-3" aria-hidden="true" />
                      Partner
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground font-normal">
                      <Calendar
                        className="size-3 text-muted-foreground/70 shrink-0"
                        aria-hidden="true"
                      />
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                </TableCell>

                {/* Actions */}
                <TableCell className="py-2.5 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onView(item)}
                      className="h-7 text-xs font-semibold text-foreground bg-muted/40 hover:bg-accent border-border rounded-md gap-1.5 px-2.5 cursor-pointer shadow-2xs"
                    >
                      <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      <span>View Details</span>
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(item)}
                      className="size-7 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md cursor-pointer"
                      title="Edit Details"
                      aria-label="Edit review center"
                    >
                      <Edit3 className="size-3.5" aria-hidden="true" />
                    </Button>

                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(item)}
                        className="size-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md cursor-pointer"
                        title="Remove Partner"
                        aria-label="Remove review center"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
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
