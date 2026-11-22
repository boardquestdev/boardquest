import React, { useState } from "react";
import { CheckCircle2, PlusCircleIcon } from "lucide-react";
import MarronButton from "./MarronButton";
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
        <MarronButton
          icon={<CheckCircle2 size={15} />}
          label="Quota Completed"
          onClick={handleAddQuestion}
          className="bg-emerald-600 hover:bg-emerald-700 hover:text-white border-emerald-600 shadow-2xs"
        />
      ) : (
        <MarronButton
          icon={<PlusCircleIcon />}
          label="Add Question"
          onClick={handleAddQuestion}
        />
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
