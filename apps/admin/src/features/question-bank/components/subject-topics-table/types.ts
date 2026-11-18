import React from "react";
import type { Topic } from "@/features/question-bank";

export interface SubjectTopicsTableProps {
  topics: Topic[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  selectedTopicIds?: string[];
  onSelectAll?: (checked: boolean) => void;
  onSelectTopic?: (id: string, checked: boolean) => void;
  onViewQuestions?: (topic: Topic) => void;
  onEditTopic?: (topic: Topic) => void;
  onDeleteTopic?: (topic: Topic) => void;
  canManage?: boolean;
  categoryName?: string;
  pagination?: React.ReactNode;
  onResetFilters?: () => void;
  onAddTopic?: () => void;
}

export interface SubjectTopicsSkeletonProps {
  rowCount?: number;
}

export interface SubjectTopicsEmptyProps {
  onResetFilters?: () => void;
  onAddTopic?: () => void;
  canManage?: boolean;
}

export interface SubjectTopicsErrorProps {
  onRetry?: () => void;
}

export interface SubjectTopicsActionsDropdownProps {
  topic: Topic;
  onViewQuestions?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  canManage?: boolean;
}

export interface SubjectTopicsSearchFiltersBarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  sortOption: string;
  onSortChange: (val: any) => void;
  onResetFilters: () => void;
  viewMode: "list" | "grid";
  onViewModeChange: (mode: "list" | "grid") => void;
  selectedCount?: number;
  onClearSelection?: () => void;
  onBulkDelete?: () => void;
  canManage?: boolean;
  isDeletePending?: boolean;
  onAddTopic?: () => void;
}
