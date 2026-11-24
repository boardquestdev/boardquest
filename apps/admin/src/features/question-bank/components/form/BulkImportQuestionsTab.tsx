import React, { useMemo } from "react";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useCategories } from "@/features/subjects";
import { useExtractedQuestionsStore } from "@/store/QuestionBankStore";
import UploadZone from "../UploadZone";
import ExtractedFilePreview from "../extracted/ExtractedFilePreview";

export function BulkImportQuestionsTab() {
  const { isTeacher, isSubjectAssigned, handledCategories } = useRoleFlags();
  const { data: rawCategories = [] } = useCategories();
  const { extractedQuestions } = useExtractedQuestionsStore();

  const categories = useMemo(() => {
    if (!isTeacher) return rawCategories;
    const filtered = rawCategories.filter(
      (cat: any) =>
        isSubjectAssigned(cat.id || cat._id) ||
        isSubjectAssigned(cat.name)
    );
    if (filtered.length > 0) return filtered;
    if (handledCategories && handledCategories.length > 0) {
      return handledCategories as any[];
    }
    if (rawCategories.length > 0) {
      return rawCategories;
    }
    return [];
  }, [isTeacher, rawCategories, isSubjectAssigned, handledCategories]);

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
