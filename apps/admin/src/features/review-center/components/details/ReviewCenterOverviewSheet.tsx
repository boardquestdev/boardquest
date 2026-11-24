import React, { useState } from "react";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  Copy,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { showFeedback } from "@/components/modal";
import type { ReviewCenterRepresentative } from "../../types/types";

export interface ReviewCenterOverviewSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reviewCenter?: ReviewCenterRepresentative | null;
  isLoading?: boolean;
  studentsCount: number;
  schedulesCount: number;
  formatDate: (dateString?: string) => string;
  onNavigateStudentsTab?: () => void;
  onNavigateSchedulesTab?: () => void;
  onOpenEdit?: () => void;
}

export default function ReviewCenterOverviewSheet({
  open,
  onOpenChange,
  reviewCenter,
  isLoading = false,
  studentsCount,
  schedulesCount,
  formatDate,
  onNavigateStudentsTab,
  onNavigateSchedulesTab,
}: ReviewCenterOverviewSheetProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!reviewCenter?.email) return;
    navigator.clipboard.writeText(reviewCenter.email);
    setCopiedEmail(true);
    showFeedback.success("Email copied to clipboard!");
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const formatCount = (count: number) => {
    if (count >= 0 && count < 10) {
      return `0${count}`;
    }
    return count.toLocaleString();
  };

  const getInitials = (name?: string) => {
    if (!name) return "RC";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:max-w-lg data-[side=right]:sm:max-w-lg data-[side=right]:md:max-w-lg sm:max-w-lg md:max-w-lg flex flex-col p-0 gap-0 overflow-hidden bg-background text-foreground font-sans"
      >
        {/* ── Sheet Header ── */}
        <SheetHeader className="p-4 sm:p-5 border-b border-border bg-card shrink-0 gap-3 text-left">
          <div className="flex items-center gap-3 min-w-0 pr-8">
            <div className="size-11 rounded-md bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
              {isLoading ? (
                <Skeleton className="size-full rounded-md" />
              ) : (
                getInitials(reviewCenter?.companyName || reviewCenter?.name)
              )}
            </div>

            <div className="space-y-0.5 min-w-0">
              <SheetTitle className="text-base font-bold text-foreground tracking-tight truncate">
                {isLoading ? (
                  <Skeleton className="h-5 w-44" />
                ) : (
                  reviewCenter?.companyName || "Review Center Profile"
                )}
              </SheetTitle>

              {isLoading ? (
                <Skeleton className="h-4 w-32" />
              ) : reviewCenter?.name ? (
                <SheetDescription className="text-xs text-muted-foreground truncate">
                  {reviewCenter.name}
                </SheetDescription>
              ) : null}
            </div>
          </div>
        </SheetHeader>

        {/* ── Scrollable Body ── */}
        <ScrollArea className="flex-1 min-h-0 overflow-y-auto">
          <div className="p-4 sm:p-5 space-y-4 font-sans">
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-20 w-full rounded-md" />
                <Skeleton className="h-44 w-full rounded-md" />
                <Skeleton className="h-36 w-full rounded-md" />
              </div>
            ) : (
              <>
                {/* ── Key Metrics Summary ── */}
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {/* Candidates */}
                  <Card
                    size="sm"
                    onClick={() => {
                      onNavigateStudentsTab?.();
                      onOpenChange(false);
                    }}
                    className="group relative hover:ring-foreground/20 transition-colors cursor-pointer rounded-md flex flex-col justify-between p-3 ring-1 ring-foreground/10 bg-card"
                  >
                    <div className="flex items-center justify-between pb-1">
                      <div className="size-6 rounded-md bg-muted flex items-center justify-center text-muted-foreground">
                        <GraduationCap className="size-3 stroke-[2]" aria-hidden="true" />
                      </div>
                      <ArrowRight className="size-3 text-muted-foreground/60 group-hover:text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-mono tabular-nums">
                        {formatCount(studentsCount)}
                      </div>
                      <p className="text-[10.5px] text-muted-foreground truncate font-medium">
                        Enrolled
                      </p>
                    </div>
                  </Card>

                  {/* Schedules */}
                  <Card
                    size="sm"
                    onClick={() => {
                      onNavigateSchedulesTab?.();
                      onOpenChange(false);
                    }}
                    className="group relative hover:ring-foreground/20 transition-colors cursor-pointer rounded-md flex flex-col justify-between p-3 ring-1 ring-foreground/10 bg-card"
                  >
                    <div className="flex items-center justify-between pb-1">
                      <div className="size-6 rounded-md bg-muted flex items-center justify-center text-muted-foreground">
                        <Calendar className="size-3 stroke-[2]" aria-hidden="true" />
                      </div>
                      <ArrowRight className="size-3 text-muted-foreground/60 group-hover:text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xl sm:text-2xl font-bold tracking-tight text-foreground font-mono tabular-nums">
                        {formatCount(schedulesCount)}
                      </div>
                      <p className="text-[10.5px] text-muted-foreground truncate font-medium">
                        Schedules
                      </p>
                    </div>
                  </Card>

                  {/* Coverage */}
                  <Card
                    size="sm"
                    className="rounded-md flex flex-col justify-between p-3 ring-1 ring-foreground/10 bg-card"
                  >
                    <div className="flex items-center justify-between pb-1">
                      <div className="size-6 rounded-md bg-muted flex items-center justify-center text-muted-foreground">
                        <MapPin className="size-3 stroke-[2]" aria-hidden="true" />
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-sm sm:text-base font-bold tracking-tight text-foreground font-mono truncate">
                        {reviewCenter?.location || "PH"}
                      </div>
                      <p className="text-[10.5px] text-muted-foreground truncate font-medium">
                        Jurisdiction
                      </p>
                    </div>
                  </Card>
                </div>

                {/* ── Organization Details (First) ── */}
                <Card className="rounded-md bg-card p-4 flex flex-col gap-3 font-sans ring-1 ring-foreground/10">
                  <div className="flex items-center justify-between border-b border-foreground/10 pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="size-6 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                        <Building2 className="size-3 text-primary" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Organization Details
                      </span>
                    </div>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      Partner Institution
                    </Badge>
                  </div>

                  <div className="divide-y divide-foreground/10 text-xs">
                    {/* Organization Name */}
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-medium flex items-center gap-2">
                        <Building2 className="size-3.5 text-muted-foreground/70" aria-hidden="true" />
                        Institution Name
                      </span>
                      <span className="font-semibold text-foreground text-xs text-right">
                        {reviewCenter?.companyName || "Review Center"}
                      </span>
                    </div>

                    {/* Campus / Location */}
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-medium flex items-center gap-2">
                        <MapPin className="size-3.5 text-muted-foreground/70" aria-hidden="true" />
                        Campus / Jurisdiction
                      </span>
                      <span className="font-semibold text-foreground text-xs text-right">
                        {reviewCenter?.location || "Philippines"}
                      </span>
                    </div>

                    {/* Partner ID */}
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-medium flex items-center gap-2">
                        <Badge variant="outline" className="text-[9px] px-1 py-0">ID</Badge>
                        Partner Code
                      </span>
                      <span className="font-semibold font-mono text-foreground text-xs text-right">
                        {reviewCenter?.employeeId || "RC-PARTNER"}
                      </span>
                    </div>

                    {/* Registration Date */}
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-medium flex items-center gap-2">
                        <Calendar className="size-3.5 text-muted-foreground/70" aria-hidden="true" />
                        Registration Date
                      </span>
                      <span className="font-semibold text-foreground text-xs font-mono text-right">
                        {formatDate(reviewCenter?.createdAt)}
                      </span>
                    </div>
                  </div>
                </Card>

                {/* ── Representative & Contact Details (Second) ── */}
                <Card className="rounded-md bg-card p-4 flex flex-col gap-3 font-sans ring-1 ring-foreground/10">
                  <div className="flex items-center justify-between border-b border-foreground/10 pb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="size-6 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                        <User className="size-3 text-primary" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Representative &amp; Contact
                      </span>
                    </div>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      Authorized Rep
                    </Badge>
                  </div>

                  <div className="divide-y divide-foreground/10 text-xs">
                    {/* Representative Name */}
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-medium flex items-center gap-2">
                        <User className="size-3.5 text-muted-foreground/70" aria-hidden="true" />
                        Representative Name
                      </span>
                      <span className="font-semibold text-foreground text-xs text-right">
                        {reviewCenter?.name || "Representative"}
                      </span>
                    </div>

                    {/* Email */}
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-medium flex items-center gap-2">
                        <Mail className="size-3.5 text-muted-foreground/70" aria-hidden="true" />
                        Contact Email
                      </span>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <a
                          href={`mailto:${reviewCenter?.email}`}
                          className="font-semibold text-foreground hover:text-primary underline truncate max-w-[180px]"
                        >
                          {reviewCenter?.email || "N/A"}
                        </a>
                        {reviewCenter?.email && (
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            type="button"
                            onClick={handleCopyEmail}
                            className="size-5 p-0 text-muted-foreground hover:text-foreground rounded transition-colors cursor-pointer"
                            title="Copy Email"
                            aria-label="Copy Email"
                          >
                            {copiedEmail ? (
                              <Check className="size-3 text-success" aria-hidden="true" />
                            ) : (
                              <Copy className="size-3" aria-hidden="true" />
                            )}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="py-2 flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-medium flex items-center gap-2">
                        <Phone className="size-3.5 text-muted-foreground/70" aria-hidden="true" />
                        Phone Contact
                      </span>
                      <span className="font-semibold text-foreground text-xs text-right">
                        {reviewCenter?.phonenumber || "Not specified"}
                      </span>
                    </div>
                  </div>
                </Card>
              </>
            )}
          </div>
        </ScrollArea>

        {/* ── Sheet Footer ── */}
        <SheetFooter className="p-3.5 sm:p-4 border-t border-border bg-card/60 flex flex-row items-center justify-end gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs cursor-pointer"
          >
            Close
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
