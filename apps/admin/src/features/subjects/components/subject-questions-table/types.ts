import React from "react";
import type { Question } from "@/types/question";

export interface SubjectQuestionsTableProps {
  questions: Question[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  selectedQuestionIds?: string[];
  onSelectAll?: (checked: boolean) => void;
  onSelectQuestion?: (id: string, checked: boolean) => void;
  onViewQuestion?: (id: string) => void;
  onEditQuestion?: (id: string) => void;
  onDeleteQuestion?: (id: string) => void;
  onParaphraseQuestion?: (question: Question) => void;
  canManage?: boolean;
  currentUserId?: string;
  currentUserRole?: string;
  pagination?: React.ReactNode;
  onResetFilters?: () => void;
  onAddQuestion?: () => void;
}

export interface SubjectQuestionsSkeletonProps {
  rowCount?: number;
}

export interface SubjectQuestionsEmptyProps {
  onResetFilters?: () => void;
  onAddQuestion?: () => void;
  canManage?: boolean;
}

export interface SubjectQuestionsErrorProps {
  onRetry?: () => void;
}

export interface SubjectQuestionsActionsDropdownProps {
  question: Question;
  currentUserId?: string;
  currentUserRole?: string;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onParaphrase?: () => void;
}
