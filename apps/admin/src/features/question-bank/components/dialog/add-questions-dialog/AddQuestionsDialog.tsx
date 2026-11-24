import React from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { AddQuestionsDialogProps } from "./types";
import { useAddQuestionsDialog } from "./useAddQuestionsDialog";
import { AddQuestionsDialogHeader } from "./AddQuestionsDialogHeader";
import { AddQuestionsRowsList } from "./AddQuestionsRowsList";
import { AddQuestionsFileImportDropzone } from "./AddQuestionsFileImportDropzone";
import { AddQuestionsDialogFooter } from "./AddQuestionsDialogFooter";
import CreateQuestionModal from "../CreateQuestionModal";

export function AddQuestionsDialog({
  open,
  onClose,
  defaultCategoryId = "",
  defaultCategoryName = "",
  defaultIsCaseStudy = false,
  onSuccess,
}: AddQuestionsDialogProps) {
  const {
    questions,
    editingQuestion,
    isEditorModalOpen,
    setIsEditorModalOpen,
    showFileImport,
    setShowFileImport,
    isPending,
    isSavingDraft,
    handleOpenAdd,
    handleOpenEdit,
    handleDelete,
    handleReorderQuestions,
    handleSaveStagedQuestion,
    handleImportQuestions,
    handleUploadAll,
    handleSaveDraft,
  } = useAddQuestionsDialog({
    open,
    onClose,
    defaultCategoryId,
    defaultCategoryName,
    defaultIsCaseStudy,
    onSuccess,
  });

  return (
    <>
      {/* 1. Staging Queue Sheet (Always shown first) */}
      <Sheet
        open={open && !isEditorModalOpen}
        onOpenChange={(isOpen) => !isOpen && onClose()}
      >
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full data-[side=right]:w-full data-[side=right]:max-w-xl data-[side=right]:sm:max-w-2xl data-[side=right]:lg:max-w-3xl sm:max-w-2xl lg:max-w-3xl p-0 flex flex-col gap-0 overflow-hidden bg-background text-foreground font-sans border-l border-border"
        >
          <AddQuestionsDialogHeader
            stagedCount={questions.length}
            categoryName={defaultCategoryName}
            showFileImport={showFileImport}
            onToggleFileImport={() => setShowFileImport((prev) => !prev)}
            onClose={onClose}
          />

          <div className="flex-1 overflow-y-auto min-h-0">
            {showFileImport ? (
              <AddQuestionsFileImportDropzone
                categoryId={defaultCategoryId}
                isExtracting={false}
                onImportQuestions={handleImportQuestions}
                onManualEntry={() => setShowFileImport(false)}
              />
            ) : (
              <AddQuestionsRowsList
                questions={questions}
                categoryName={defaultCategoryName}
                onAddQuestion={handleOpenAdd}
                onEditQuestion={handleOpenEdit}
                onDeleteQuestion={handleDelete}
                onReorderQuestions={handleReorderQuestions}
                onSwitchToFileImport={() => setShowFileImport(true)}
              />
            )}
          </div>

          <AddQuestionsDialogFooter
            showFileImport={showFileImport}
            isPending={isPending}
            isSavingDraft={isSavingDraft}
            stagedCount={questions.length}
            onClose={onClose}
            onSaveDraft={handleSaveDraft}
            onUploadAll={handleUploadAll}
          />
        </SheetContent>
      </Sheet>

      {/* 2. Detailed Single Question Editor Modal (Opened from the queue) */}
      <CreateQuestionModal
        isOpen={isEditorModalOpen}
        onOpenChange={(isOpen) => {
          setIsEditorModalOpen(isOpen);
        }}
        defaultCategoryId={defaultCategoryId}
        defaultCategoryName={defaultCategoryName}
        defaultIsCaseStudy={defaultIsCaseStudy}
        initialData={editingQuestion}
        onSaveStagedQuestion={handleSaveStagedQuestion}
      />
    </>
  );
}

export const AddQuestionsSheet = AddQuestionsDialog;
export default AddQuestionsDialog;
