import { BookOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/custom/Pagination";
import { SubjectAssessmentCard } from "./SubjectAssessmentCard";
import type { Assessment } from "../../types";

interface SubjectAssessmentsListProps {
  assessments: Assessment[];
  paginatedAssessments: Assessment[];
  currentSubjectName: string;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onCreateOpen: () => void;
  onNavigateAssessment: (assessmentId: string) => void;
  onPreviewPdf: (assessmentId: string) => void;
  onEmailReports: (assessmentId: string, title: string) => void;
  onDeleteAssessment: (assessmentId: string, title: string) => void;
  isEmailPending?: boolean;
}

export function SubjectAssessmentsList({
  assessments,
  paginatedAssessments,
  currentSubjectName,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onCreateOpen,
  onNavigateAssessment,
  onPreviewPdf,
  onEmailReports,
  onDeleteAssessment,
  isEmailPending,
}: SubjectAssessmentsListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <span>Recorded Assessments ({assessments.length})</span>
        </h2>
      </div>

      {assessments.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-border rounded-2xl bg-card">
          <div className="p-3 bg-muted w-fit mx-auto rounded-full text-muted-foreground mb-3">
            <BookOpen className="size-6" />
          </div>
          <h3 className="text-sm font-bold text-foreground">
            No assessments recorded in {currentSubjectName}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            Get started by creating a new quiz, prelim, or mock board exam for
            this subject.
          </p>
          <Button
            onClick={onCreateOpen}
            size="sm"
            className="mt-4 font-bold gap-1.5 cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Create First Assessment</span>
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedAssessments.map((a) => (
              <SubjectAssessmentCard
                key={a.id}
                assessment={a}
                onClick={() => onNavigateAssessment(a.id)}
                onPreviewPdf={onPreviewPdf}
                onEmailReports={onEmailReports}
                onDeleteAssessment={onDeleteAssessment}
                isEmailPending={isEmailPending}
              />
            ))}
          </div>

          {/* Pagination Footer */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={assessments.length}
            pageSize={pageSize}
            pageSizeOptions={[3, 6, 9, 12, 24]}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            itemName="assessments"
          />
        </>
      )}
    </div>
  );
}
