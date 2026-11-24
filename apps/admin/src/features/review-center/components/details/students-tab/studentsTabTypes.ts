import type React from "react";
import type { ReviewCenterCandidateItem } from "../../../api/useReviewCenter";
import type { ReviewCenterRepresentative } from "../../../types/types";

export interface ReviewCenterStudentsTabProps {
  reviewCenter: ReviewCenterRepresentative | null | undefined;
}

export interface ReviewCenterStudentsTableProps {
  candidates: ReviewCenterCandidateItem[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  searchTerm?: string;
  companyName?: string;
  onSelectCandidateForScores: (candidate: ReviewCenterCandidateItem) => void;
  pagination?: React.ReactNode;
  onResetFilters?: () => void;
  selectedSchoolYear?: string;
  onSchoolYearChange?: (sy: string) => void;
  schoolYears?: string[];
  selectedGameStatus?: string;
  onGameStatusChange?: (status: string) => void;
}

export interface ReviewCenterStudentsTableSkeletonProps {
  rowCount?: number;
}

export interface ReviewCenterStudentsTableEmptyProps {
  searchTerm?: string;
  companyName?: string;
  onResetFilters?: () => void;
}

export interface ReviewCenterStudentsTableErrorProps {
  onRetry?: () => void;
}

export interface ReviewCenterStudentsTableActionsDropdownProps {
  candidate: ReviewCenterCandidateItem;
  onSelectCandidateForScores: (candidate: ReviewCenterCandidateItem) => void;
}

export function formatEnrolledDate(dateStr?: string): string {
  if (!dateStr) return "N/A";
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "N/A";
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "N/A";
  }
}
