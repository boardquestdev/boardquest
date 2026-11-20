import type React from "react";
import type { Category } from "../../api/useCategories";

export interface SubjectTableProps {
  subjects: Category[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  canManage?: boolean;
  selectedSubjectIds?: string[];
  onSelectAll?: (selected: boolean) => void;
  onSelectSubject?: (subjectId: string, selected: boolean) => void;
  onEdit?: (subject: Category) => void;
  onDelete?: (subject: Category) => void;
  onViewDetails?: (subject: Category) => void;
  onViewTopics?: (subject: Category) => void;
  pagination?: React.ReactNode;
  onResetFilters?: () => void;
  onAddSubject?: () => void;
}

export interface SubjectTableSkeletonProps {
  rowCount?: number;
}

export interface SubjectTableEmptyProps {
  onResetFilters?: () => void;
  onAddSubject?: () => void;
  canManage?: boolean;
}

export interface SubjectTableErrorProps {
  onRetry?: () => void;
}

export interface SubjectTableActionsDropdownProps {
  subject: Category;
  canManage?: boolean;
  onEdit?: (subject: Category) => void;
  onDelete?: (subject: Category) => void;
  onViewDetails?: (subject: Category) => void;
  onViewTopics?: (subject: Category) => void;
}
