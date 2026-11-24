import { useState } from "react";
import { Badge } from "@/components/reui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { showFeedback } from "@/components/modal";
import type { ReviewCenterRepresentative } from "../../types/types";

interface ReviewCenterOverviewTabProps {
  reviewCenter: ReviewCenterRepresentative | null | undefined;
  studentsCount: number;
  schedulesCount: number;
  formatDate: (dateString?: string) => string;
  onNavigateStudentsTab: () => void;
  onNavigateSchedulesTab: () => void;
}

export default function ReviewCenterOverviewTab({
  reviewCenter,
  studentsCount,
  schedulesCount,
  formatDate,
  onNavigateStudentsTab,
  onNavigateSchedulesTab,
}: ReviewCenterOverviewTabProps) {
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

  return (
    <div className="space-y-4 animate-in fade-in duration-200 font-sans">
      {/* ── Key Metric Cards (Patterned after Dashboard KPI Cards) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 font-sans">
        {/* Enrolled Students Card */}
        <Card
          size="sm"
          onClick={onNavigateStudentsTab}
          className="group relative hover:ring-foreground/20 transition-colors cursor-pointer rounded-md flex flex-col justify-between p-4"
        >
          <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                <GraduationCap className="size-3.5 stroke-[2]" />
              </div>
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                Enrolled Candidates
              </CardDescription>
            </div>
            <ArrowRight className="size-3.5 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
          </CardHeader>
          <CardContent className="p-0 space-y-1">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
              {formatCount(studentsCount)}
            </div>
            <p className="text-xs text-muted-foreground truncate leading-tight">
              Active student roster in review center
            </p>
          </CardContent>
        </Card>

        {/* Active Schedules Card */}
        <Card
          size="sm"
          onClick={onNavigateSchedulesTab}
          className="group relative hover:ring-foreground/20 transition-colors cursor-pointer rounded-md flex flex-col justify-between p-4"
        >
          <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                <Calendar className="size-3.5 stroke-[2]" />
              </div>
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                Review Programs & Batches
              </CardDescription>
            </div>
            <ArrowRight className="size-3.5 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
          </CardHeader>
          <CardContent className="p-0 space-y-1">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono tabular-nums">
              {formatCount(schedulesCount)}
            </div>
            <p className="text-xs text-muted-foreground truncate leading-tight">
              Scheduled cohorts & review periods
            </p>
          </CardContent>
        </Card>

        {/* Regional Coverage Card */}
        <Card
          size="sm"
          className="group relative hover:ring-foreground/20 transition-colors rounded-md flex flex-col justify-between p-4"
        >
          <CardHeader className="flex flex-row items-center justify-between pb-1 p-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                <MapPin className="size-3.5 stroke-[2]" />
              </div>
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
                Regional Coverage
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0 space-y-1">
            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground font-mono truncate">
              {reviewCenter?.location || "Philippines"}
            </div>
            <p className="text-xs text-muted-foreground truncate leading-tight">
              Accredited partner jurisdiction
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── 2-Column Details Layout with Unified Card Borders ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Contact & Profile Card (3 cols) */}
        <Card className="lg:col-span-3 rounded-md bg-card p-4 sm:p-5 flex flex-col gap-4 font-sans">
          <CardHeader className="flex flex-row items-center justify-between border-b border-foreground/10 pb-3 p-0">
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                <Building2 className="size-3.5 stroke-[2] text-primary" />
              </div>
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Representative & Contact Details
              </CardTitle>
            </div>
            <Badge variant="secondary" className="font-mono text-xs">
              Verified Profile
            </Badge>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-foreground/10 text-xs">
            {/* Representative Name */}
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-muted-foreground font-medium text-xs flex items-center gap-2">
                <User className="size-3.5 text-muted-foreground/70" /> Representative Name
              </span>
              <span className="font-semibold text-foreground text-xs">
                {reviewCenter?.name || "Representative"}
              </span>
            </div>

            {/* Email */}
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-muted-foreground font-medium text-xs flex items-center gap-2">
                <Mail className="size-3.5 text-muted-foreground/70" /> Contact Email
              </span>
              <div className="flex items-center gap-1.5 min-w-0">
                <a
                  href={`mailto:${reviewCenter?.email}`}
                  className="font-semibold text-foreground hover:text-primary underline truncate max-w-[200px]"
                >
                  {reviewCenter?.email || "N/A"}
                </a>
                {reviewCenter?.email && (
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    type="button"
                    onClick={handleCopyEmail}
                    className="h-5 w-5 p-0 text-muted-foreground hover:text-foreground rounded transition-colors cursor-pointer"
                    title="Copy Email"
                    aria-label="Copy Email"
                  >
                    {copiedEmail ? (
                      <Check className="size-3 text-emerald-500" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                  </Button>
                )}
              </div>
            </div>

            {/* Phone */}
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-muted-foreground font-medium text-xs flex items-center gap-2">
                <Phone className="size-3.5 text-muted-foreground/70" /> Phone Contact
              </span>
              <span className="font-semibold text-foreground text-xs">
                {reviewCenter?.phonenumber || "Not specified"}
              </span>
            </div>

            {/* Location */}
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-muted-foreground font-medium text-xs flex items-center gap-2">
                <MapPin className="size-3.5 text-muted-foreground/70" /> Campus / Location
              </span>
              <span className="font-semibold text-foreground text-xs">
                {reviewCenter?.location || "Philippines"}
              </span>
            </div>

            {/* Registration Date */}
            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-muted-foreground font-medium text-xs flex items-center gap-2">
                <Calendar className="size-3.5 text-muted-foreground/70" /> Date Registered
              </span>
              <span className="font-semibold text-foreground text-xs font-mono">
                {formatDate(reviewCenter?.createdAt)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Institutional Standing Card (2 cols) */}
        <Card className="lg:col-span-2 rounded-md bg-card p-4 sm:p-5 flex flex-col gap-4 font-sans">
          <CardHeader className="flex flex-row items-center justify-between border-b border-foreground/10 pb-3 p-0">
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                <ShieldCheck className="size-3.5 stroke-[2] text-primary" />
              </div>
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Standing & Credentials
              </CardTitle>
            </div>
            <Badge variant="success-light" className="text-xs font-medium">
              Active
            </Badge>
          </CardHeader>

          <CardContent className="p-0 space-y-2.5">
            <div className="p-3 rounded-md bg-muted/30 ring-1 ring-foreground/10 flex items-center gap-3">
              <div className="size-8 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
                <Award className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Affiliation Tier
                </p>
                <p className="text-xs font-semibold text-foreground truncate">
                  Official Reviewer Partner
                </p>
              </div>
            </div>

            <div className="p-3 rounded-md bg-muted/30 ring-1 ring-foreground/10 flex items-center gap-3">
              <div className="size-8 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Partner Status
                </p>
                <p className="text-xs font-semibold text-foreground truncate">
                  Verified Academic Institution
                </p>
              </div>
            </div>

            <div className="p-3 rounded-md bg-muted/30 ring-1 ring-foreground/10 flex items-center gap-3">
              <div className="size-8 rounded-md bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
                  Portal Access
                </p>
                <p className="text-xs font-semibold text-foreground truncate">
                  External Representative Login
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
