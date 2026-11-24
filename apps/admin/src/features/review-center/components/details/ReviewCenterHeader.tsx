import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Building2,
  Calendar,
  GraduationCap,
} from "lucide-react";
import type { ReviewCenterRepresentative } from "../../types/types";
import ExportReviewCenterPdfButton from "../button/ExportReviewCenterPdfButton";

export interface ReviewCenterHeaderProps {
  reviewCenter: ReviewCenterRepresentative | null | undefined;
  isLoading: boolean;
  canManage: boolean;
  activeTab: "students" | "schedules";
  studentsCount: number;
  schedulesCount: number;
  onTabChange: (tab: "students" | "schedules") => void;
  onOpenOverview: () => void;
  onOpenEdit?: () => void;
  onBackNav: () => void;
}

export default function ReviewCenterHeader({
  reviewCenter,
  isLoading,
  canManage: _canManage,
  activeTab,
  studentsCount,
  schedulesCount,
  onTabChange,
  onOpenOverview,
  onBackNav,
}: ReviewCenterHeaderProps) {
  const getInitials = (name?: string) => {
    if (!name) return "RC";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="flex flex-col gap-2.5 sticky top-0 bg-background/95 backdrop-blur-md pb-0 pt-1 -mt-1 z-10 font-sans">
      {/* Back Button */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="xs"
          type="button"
          onClick={onBackNav}
          className="h-auto p-0 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary transition-colors cursor-pointer group hover:bg-transparent"
        >
          <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
          Back
        </Button>
      </div>

      {/* Main Title & Action Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Avatar Icon */}
          <div className="size-11 rounded-md bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
            {isLoading ? (
              <Skeleton className="size-full rounded-md" />
            ) : (
              getInitials(reviewCenter?.companyName || reviewCenter?.name)
            )}
          </div>

          <div className="space-y-0.5 min-w-0">
            <h1 className="text-lg font-bold text-foreground tracking-tight truncate">
              {isLoading ? (
                <Skeleton className="h-6 w-48" />
              ) : (
                reviewCenter?.companyName || "Review Center Profile"
              )}
            </h1>

            {isLoading ? (
              <Skeleton className="h-4 w-32" />
            ) : reviewCenter?.name ? (
              <p className="text-xs text-muted-foreground truncate">
                {reviewCenter.name}
              </p>
            ) : null}
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <Button
            type="button"
            onClick={onOpenOverview}
            variant="outline"
            className="rounded-md border-border hover:bg-muted text-xs font-semibold px-3 h-8.5 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Building2 size={13} />
            <span>Overview Info</span>
          </Button>

          {reviewCenter && (
            <ExportReviewCenterPdfButton reviewCenterId={reviewCenter.id} />
          )}
        </div>
      </div>

      {/* Navigation Tabs: Students & Schedules */}
      <div className="flex items-center justify-between">
        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            onTabChange(val as "students" | "schedules");
          }}
        >
          <TabsList variant="line" className="h-9">
            <TabsTrigger
              value="students"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <GraduationCap className="size-3.5 stroke-[2]" aria-hidden="true" />
              <span>Students</span>
              <Badge variant="secondary">
                {studentsCount}
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="schedules"
              className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Calendar className="size-3.5 stroke-[2]" aria-hidden="true" />
              <span>Schedules</span>
              <Badge variant="secondary">
                {schedulesCount}
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}
