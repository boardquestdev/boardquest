import {
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/reui/badge";
import { getCandidateInitials } from "./candidateScoreTypes";

export interface CandidateScoreModalHeaderProps {
  displayName: string;
  schoolId?: string | null;
  email?: string;
  schoolYear?: string;
  companyName?: string;
}

export default function CandidateScoreModalHeader({
  displayName,
  schoolId,
  email,
  schoolYear,
  companyName,
}: CandidateScoreModalHeaderProps) {
  const initials = getCandidateInitials(displayName);

  return (
    <SheetHeader className="p-4 sm:p-5 border-b border-border bg-card shrink-0 gap-3 text-left">
      <div className="flex items-center gap-3 pr-8 min-w-0">
        <div className="size-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0 border border-primary/20">
          {initials}
        </div>
        <div className="min-w-0">
          <SheetTitle className="text-base font-bold tracking-tight text-foreground flex items-center gap-2">
            <span className="truncate">{displayName}</span>
            {schoolId && (
              <Badge
                variant="outline"
                className="font-mono text-[10px] shrink-0"
              >
                {schoolId}
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground mt-0.5 truncate">
            {email || "Enrolled Student"} • SY {schoolYear || "2026-2027"}
            {companyName && ` • ${companyName}`}
          </SheetDescription>
        </div>
      </div>
    </SheetHeader>
  );
}
