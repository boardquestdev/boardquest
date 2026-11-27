import React from "react";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/reui/badge";
import AddQuestionButton from "@/components/custom/button/AddQuestionButton";
import { ExportPdfButton } from "../button/ExportPdfButton";

export interface QuestionBankHeaderProps {
  title?: string;
  description?: string;
  totalCount?: number;
  selectedCategory?: string;
  categoryName?: string;
  selectedCaseStudy?: string;
  defaultIsCaseStudy?: boolean;
  totalApprovedCount?: number;
  onQuestionCreated?: () => void;
}

export function QuestionBankHeader({
  title = "All Questions",
  description = "Browse and manage evaluation questions across all subjects.",
  totalCount,
  selectedCategory,
  categoryName = "All Subjects",
  selectedCaseStudy,
  defaultIsCaseStudy,
  totalApprovedCount,
  onQuestionCreated,
}: QuestionBankHeaderProps) {
  const isCaseStudyDefault =
    defaultIsCaseStudy ?? (selectedCaseStudy === "YES");
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-sans pb-1">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <BookOpen className="size-5 text-primary" aria-hidden="true" />
          <span>{title}</span>
          {/* {totalCount !== undefined && totalCount > 0 && (
            <Badge variant="secondary" className="font-mono text-xs tabular-nums">
              {totalCount} questions
            </Badge>
          )} */}
        </h1>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
        <ExportPdfButton
          currentCategory={selectedCategory}
          currentCategoryName={categoryName}
          totalApprovedCount={totalApprovedCount}
        />
        <AddQuestionButton
          categoryId={selectedCategory === "ALL" ? undefined : selectedCategory}
          categoryName={categoryName}
          defaultIsCaseStudy={isCaseStudyDefault}
          onQuestionCreated={onQuestionCreated}
        />
      </div>
    </div>
  );
}

export default QuestionBankHeader;
