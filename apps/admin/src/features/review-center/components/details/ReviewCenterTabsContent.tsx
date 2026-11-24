import { Skeleton } from "@/components/ui/skeleton";
import ReviewCenterStudentsTab from "./ReviewCenterStudentsTab";
import ReviewCenterSchedulesTab from "./ReviewCenterSchedulesTab";
import type { ReviewCenterRepresentative } from "../../types/types";

export interface ReviewCenterTabsContentProps {
  activeTab: "students" | "schedules" | string;
  isLoading: boolean;
  reviewCenter?: ReviewCenterRepresentative | null;
  studentsCount?: number;
  schedulesCount?: number;
  formatDate?: (dateString?: string) => string;
  onNavigateStudentsTab?: () => void;
  onNavigateSchedulesTab?: () => void;
}

export function ReviewCenterTabsContent({
  activeTab,
  isLoading,
  reviewCenter,
}: ReviewCenterTabsContentProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full rounded-md" />
        <Skeleton className="h-48 w-full rounded-md" />
      </div>
    );
  }

  if (activeTab === "schedules") {
    return <ReviewCenterSchedulesTab reviewCenter={reviewCenter || undefined} />;
  }

  return <ReviewCenterStudentsTab reviewCenter={reviewCenter || undefined} />;
}

export default ReviewCenterTabsContent;
