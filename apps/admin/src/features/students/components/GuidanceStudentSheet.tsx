import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  Mail,
  ExternalLink,
  Target,
  UserCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Award,
  BookOpen,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

import { getStudentInitials } from "@/utils/studentUtils";

export interface GuidanceStudentSheetProps {
  assignment: any | null;
  isOpen: boolean;
  onClose: () => void;
  onSendEmail?: (assignment: any) => void;
  onUpdateStatus?: (id: string, status: string, notes?: string) => void;
  isUpdatingStatus?: boolean;
}

const getInitials = (student?: { name?: string; firstName?: string; lastName?: string; initials?: string } | string): string =>
  typeof student === "string"
    ? getStudentInitials({ name: student })
    : getStudentInitials(student);

export function GuidanceStudentSheet({
  assignment,
  isOpen,
  onClose,
  onSendEmail,
  onUpdateStatus,
  isUpdatingStatus = false,
}: GuidanceStudentSheetProps) {
  const navigate = useNavigate();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  if (!assignment) return null;

  const { student, advisor, assignedBy } = assignment;
  const subjects = assignment.subjectCategory
    ? assignment.subjectCategory.split(",").map((s: string) => s.trim())
    : ["General Academic Support"];

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl md:max-w-2xl sm:w-[580px] md:w-[640px] p-0 flex flex-col gap-0 border-l border-border bg-background"
      >
        {/* Sheet Header */}
        <SheetHeader className="p-5 border-b border-border/80 bg-muted/20 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 pr-6">
            <div className="flex items-center gap-2 flex-wrap">
              {assignment.status === "RESOLVED" ? (
                <Badge variant="success-light" className="font-semibold text-xs">
                  Case Resolved
                </Badge>
              ) : assignment.status === "IN_PROGRESS" ? (
                <Badge variant="info-light" className="font-semibold text-xs">
                  In Progress
                </Badge>
              ) : (
                <Badge variant="warning-light" className="font-semibold text-xs">
                  Pending Review
                </Badge>
              )}

              {student?.level && (
                <Badge variant="outline" className="text-xs font-mono">
                  Level {student.level}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Avatar className="size-11 border border-border/80 shrink-0">
              <AvatarImage src={student?.avatarUrl} alt={student?.name} />
              <AvatarFallback className="text-sm font-semibold bg-muted text-muted-foreground">
                {getInitials(student?.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <SheetTitle className="text-sm font-semibold text-foreground truncate">
                {student?.name || "Student"}
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground truncate">
                {student?.email || "No email available"}
              </SheetDescription>
            </div>
          </div>

          {/* Separated Advisor Info Row & Button Toggle */}
          <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-border/50">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                <UserCheck className="size-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>Advisor:</span>
              </div>
              <span className="text-xs font-semibold text-foreground truncate">
                {advisor?.name || "Unassigned"}
              </span>
              {advisor?.role && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 font-normal text-muted-foreground shrink-0">
                  {advisor.role}
                </Badge>
              )}
            </div>

            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className={cn(
                    "h-7 px-2.5 text-xs font-medium gap-1.5 shrink-0 bg-background hover:bg-muted border-border/80 cursor-pointer transition-colors",
                    isPopoverOpen && "bg-muted border-foreground/30 text-foreground"
                  )}
                >
                  <span>Advisor Info</span>
                  <ChevronDown
                    className={cn(
                      "size-3 text-muted-foreground transition-transform duration-200",
                      isPopoverOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </Button>
              </PopoverTrigger>

              <PopoverContent
                align="end"
                side="bottom"
                sideOffset={6}
                className="w-80 p-3.5 text-xs font-sans space-y-3 z-[60] bg-popover border border-border shadow-md"
              >
                <PopoverHeader className="gap-1 pb-1.5 border-b border-border/60">
                  <div className="flex items-center gap-1.5 font-semibold text-foreground text-xs">
                    <UserCheck className="size-3.5 text-primary shrink-0" aria-hidden="true" />
                    <PopoverTitle className="text-xs font-semibold">Advisory Information</PopoverTitle>
                  </div>
                  <PopoverDescription className="text-[11px] text-muted-foreground">
                    Advisor assigned to mentor and guide this student.
                  </PopoverDescription>
                </PopoverHeader>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Assigned Advisor:</span>
                    <span className="font-semibold text-foreground truncate max-w-[170px]">
                      {advisor?.name || "Unassigned"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Advisor Role:</span>
                    <span className="text-foreground">{advisor?.role || "Faculty"}</span>
                  </div>
                  {advisor?.email && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">Advisor Email:</span>
                      <span className="text-muted-foreground font-mono truncate max-w-[170px]">
                        {advisor.email}
                      </span>
                    </div>
                  )}
                  {assignedBy?.name && (
                    <div className="flex justify-between items-center text-xs pt-1.5 border-t border-border/40">
                      <span className="text-muted-foreground">Assigned By:</span>
                      <span className="text-foreground">
                        {assignedBy.name} ({assignedBy.role || "Admin"})
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Case Assigned:</span>
                    <span className="font-mono text-muted-foreground">
                      {new Date(assignment.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </SheetHeader>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs font-sans">
          {/* Remedial Targets & Plan (First) */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Target className="size-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>Remedial Goals & Targets</span>
            </div>

            {/* Target Metrics Grid (KPI cards first) */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-md border border-border/70 p-2.5 bg-card flex flex-col gap-0.5">
                <span className="text-[11px] text-muted-foreground font-medium">Drill Quota</span>
                <span className="text-xs font-semibold font-mono tabular-nums text-foreground">
                  {assignment.drillQuota ? `${assignment.drillQuota} Qs` : "30 Qs"}
                </span>
              </div>
              <div className="rounded-md border border-border/70 p-2.5 bg-card flex flex-col gap-0.5">
                <span className="text-[11px] text-muted-foreground font-medium">Target Acc.</span>
                <span className="text-xs font-semibold font-mono tabular-nums text-foreground">
                  {assignment.targetAccuracy ? `≥${assignment.targetAccuracy}%` : "≥75%"}
                </span>
              </div>
              <div className="rounded-md border border-border/70 p-2.5 bg-card flex flex-col gap-0.5">
                <span className="text-[11px] text-muted-foreground font-medium">Target Due</span>
                <span className="text-xs font-semibold font-mono tabular-nums text-foreground truncate">
                  {assignment.deadline
                    ? new Date(assignment.deadline).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })
                    : "Flexible"}
                </span>
              </div>
            </div>

            {/* Subject Disciplines (Then subjects) */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {subjects.map((sub: string, i: number) => (
                <Badge key={i} variant="outline" className="text-xs font-medium">
                  <BookOpen className="size-3 mr-1 text-muted-foreground" aria-hidden="true" />
                  {sub}
                </Badge>
              ))}
            </div>
          </div>

          {/* Reason for Guidance (Clean Section, No Cards) */}
          <div className="space-y-1.5 pt-3 border-t border-border/60">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <AlertTriangle className="size-3.5 text-warning shrink-0" aria-hidden="true" />
              <span>Reason for Guidance</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {assignment.reason || "No explicit reason documented for this guidance assignment."}
            </p>
          </div>

          {/* Case Notes & Advising Plan Notes (Clean Section, No Cards) */}
          {(assignment.guidanceNotes || assignment.resolutionNotes) && (
            <div className="space-y-2.5 pt-3 border-t border-border/60">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Award className="size-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>Case Notes</span>
              </div>

              {assignment.guidanceNotes && (
                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground block">
                    Advising Plan Notes
                  </span>
                  <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                    {assignment.guidanceNotes}
                  </p>
                </div>
              )}

              {assignment.resolutionNotes && (
                <div className="space-y-1 pt-1.5 border-t border-border/40">
                  <span className="text-[11px] font-medium text-success block">
                    Resolution Notes
                  </span>
                  <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                    {assignment.resolutionNotes}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sheet Footer Actions */}
        <SheetFooter className="p-4 border-t border-border/80 bg-muted/20 flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-2 w-full">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={() => onSendEmail?.(assignment)}
              className="flex-1 text-xs gap-1.5 cursor-pointer h-8 font-medium"
            >
              <Mail className="size-3.5" aria-hidden="true" />
              <span>Reach Out Email</span>
            </Button>

            {student?.id && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  navigate(`/student-management/${student.id}`);
                }}
                className="text-xs gap-1.5 cursor-pointer h-8 font-medium"
                title="View complete student academic profile"
              >
                <ExternalLink className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Profile</span>
              </Button>
            )}
          </div>

          {/* Case status progression buttons */}
          <div className="flex items-center gap-2 w-full">
            {assignment.status === "PENDING" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUpdatingStatus}
                onClick={() => onUpdateStatus?.(assignment.id, "IN_PROGRESS")}
                className="flex-1 text-xs gap-1.5 cursor-pointer h-8"
              >
                <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Start Progress</span>
              </Button>
            )}

            {assignment.status !== "RESOLVED" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUpdatingStatus}
                onClick={() =>
                  onUpdateStatus?.(
                    assignment.id,
                    "RESOLVED",
                    "Guidance case marked as resolved from student sheet."
                  )
                }
                className="flex-1 text-xs gap-1.5 cursor-pointer h-8 text-success hover:text-success hover:bg-success/10 border-success/30"
              >
                <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
                <span>Mark Resolved</span>
              </Button>
            )}
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default GuidanceStudentSheet;
