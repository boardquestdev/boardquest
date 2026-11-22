import React, { useMemo } from "react";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useCategories } from "@/features/subjects";
import { useExtractedQuestionsStore } from "@/store/QuestionBankStore";
import UploadZone from "../UploadZone";
import ExtractedFilePreview from "../extracted/ExtractedFilePreview";

export function BulkImportQuestionsTab() {
  const { isTeacher, isSubjectAssigned } = useRoleFlags();
  const { data: rawCategories = [] } = useCategories();
  const { extractedQuestions } = useExtractedQuestionsStore();

  const categories = useMemo(() => {
    if (!isTeacher) return rawCategories;
    return rawCategories.filter((cat: any) => isSubjectAssigned(cat.id));
  }, [isTeacher, rawCategories, isSubjectAssigned]);

  return (
    <div className="animate-in fade-in duration-200">
      {extractedQuestions.length === 0 ? (
        <UploadZone categories={categories} />
      ) : (
        <ExtractedFilePreview />
      )}
    </div>
  );
}

export default BulkImportQuestionsTab;
