import { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useReviewCenter, useReviewCenterCandidates } from "../api/useReviewCenter";
import { useCalendar } from "../api/useCalendar";
import {
  ReviewCenterDetailsHeader,
  ReviewCenterTabsContent,
  ReviewCenterOverviewSheet,
  AddEditReviewCenterModal,
} from "../components";

export function ReviewCenterDetailsPage() {
  const { reviewCenterId } = useParams<{ reviewCenterId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAdminOrSuperAdmin, isTeamLead } = useRoleFlags();
  const canManage = isAdminOrSuperAdmin || isTeamLead;

  const tabParam = searchParams.get("tab");
  const [isOverviewSheetOpen, setIsOverviewSheetOpen] = useState(
    tabParam === "overview"
  );
  const activeTab: "students" | "schedules" =
    tabParam === "schedules" ? "schedules" : "students";

  const handleTabChange = (newTab: "students" | "schedules") => {
    if (newTab === activeTab) return;
    const newParams = new URLSearchParams(searchParams);
    newParams.set("tab", newTab);
    setSearchParams(newParams);
  };

  const handleOverviewSheetChange = (open: boolean) => {
    setIsOverviewSheetOpen(open);
    if (!open && searchParams.get("tab") === "overview") {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("tab");
      setSearchParams(newParams);
    }
  };

  const [isEditOpen, setIsEditOpen] = useState(false);

  // Direct queries
  const { data: reviewCenter, isLoading: isCenterLoading } = useReviewCenter(reviewCenterId);
  const { data: candidatesData } = useReviewCenterCandidates(reviewCenterId);
  const { data: schedules = [] } = useCalendar({
    company: reviewCenter?.companyName,
  });

  const studentsCount = candidatesData?.candidates?.length ?? candidatesData?.total ?? 0;
  const schedulesCount = schedules.length;

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Invalid date";
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full min-h-full font-sans bg-background text-foreground animate-in fade-in duration-200">
      {/* Top Header & Navigation Bar */}
      <ReviewCenterDetailsHeader
        reviewCenter={reviewCenter}
        isLoading={isCenterLoading}
        canManage={canManage}
        activeTab={activeTab}
        studentsCount={studentsCount}
        schedulesCount={schedulesCount}
        onTabChange={handleTabChange}
        onOpenOverview={() => setIsOverviewSheetOpen(true)}
        onBackNav={() =>
          window.history.length > 1 ? navigate(-1) : navigate("/review-center")
        }
      />

      {/* Main Tab Content Area (Students or Schedules in background) */}
      <ReviewCenterTabsContent
        activeTab={activeTab}
        isLoading={isCenterLoading}
        reviewCenter={reviewCenter}
        studentsCount={studentsCount}
        schedulesCount={schedulesCount}
        formatDate={formatDate}
        onNavigateStudentsTab={() => handleTabChange("students")}
        onNavigateSchedulesTab={() => handleTabChange("schedules")}
      />

      {/* ── Overview Sheet Drawer ── */}
      <ReviewCenterOverviewSheet
        open={isOverviewSheetOpen}
        onOpenChange={handleOverviewSheetChange}
        reviewCenter={reviewCenter}
        isLoading={isCenterLoading}
        studentsCount={studentsCount}
        schedulesCount={schedulesCount}
        formatDate={formatDate}
        onNavigateStudentsTab={() => {
          setIsOverviewSheetOpen(false);
          handleTabChange("students");
        }}
        onNavigateSchedulesTab={() => {
          setIsOverviewSheetOpen(false);
          handleTabChange("schedules");
        }}
        onOpenEdit={() => {
          setIsOverviewSheetOpen(false);
          setIsEditOpen(true);
        }}
      />

      {/* ── Edit Review Center Modal ── */}
      <AddEditReviewCenterModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        initialData={reviewCenter}
      />
    </div>
  );
}

export default ReviewCenterDetailsPage;
