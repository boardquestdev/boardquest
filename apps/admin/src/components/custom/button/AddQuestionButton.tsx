import React, { useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useMyEncodingProgress } from "@/features/encoding-tracker";
import { showFeedback } from "@/components/modal";
import AddQuestionsDialog from "@/features/question-bank/components/dialog/add-questions-dialog/AddQuestionsDialog";

interface AddQuestionButtonProps {
  categoryId?: string;
  categoryName?: string;
  defaultIsCaseStudy?: boolean;
  onQuestionCreated?: () => void;
}

export default function AddQuestionButton({
  categoryId,
  categoryName,
  defaultIsCaseStudy = false,
  onQuestionCreated,
}: AddQuestionButtonProps = {}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { isTeacher, isSubjectAssigned } = useRoleFlags();
  const { data: progress } = useMyEncodingProgress();

  const isQuotaMet =
    isTeacher &&
    Boolean(
      progress?.overall &&
        progress.overall.totalTarget > 0 &&
        progress.overall.remainingCount === 0,
    );

  const handleAddQuestion = () => {
    if (isTeacher && categoryId && !isSubjectAssigned(categoryId)) {
      showFeedback.warning(
        "Teachers can only create questions for subjects assigned to them.",
      );
      return;
    }
    if (isQuotaMet) {
      showFeedback.info(
        "Authoring Quota Met: You have completed all question authoring goals.",
        {
          description: `You authored ${progress?.overall.totalEncoded} of ${progress?.overall.totalTarget} assigned questions.`,
        },
      );
      return;
    }
    setIsModalOpen(true);
  };

  return (
    <>
      {isQuotaMet ? (
        <Button
          type="button"
          variant="success"
          size="sm"
          onClick={handleAddQuestion}
          className="cursor-pointer font-medium gap-1.5"
        >
          <CheckCircle2 aria-hidden="true" />
          <span>Quota Completed</span>
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          onClick={handleAddQuestion}
          className="cursor-pointer font-medium gap-1.5"
        >
          <Plus aria-hidden="true" />
          <span>Add Question</span>
        </Button>
      )}

      <AddQuestionsDialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultCategoryId={categoryId}
        defaultCategoryName={categoryName}
        defaultIsCaseStudy={defaultIsCaseStudy}
        onSuccess={onQuestionCreated}
      />
    </>
  );
}
