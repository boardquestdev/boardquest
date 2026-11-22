import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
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
    handleOpenAdd,
    handleOpenEdit,
    handleDelete,
    handleReorderQuestions,
    handleSaveStagedQuestion,
    handleImportQuestions,
    handleUploadAll,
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
      {/* 1. Staging Queue Dialog (Always shown first) */}
      <Dialog
        open={open && !isEditorModalOpen}
        onOpenChange={(isOpen) => !isOpen && onClose()}
      >
        <DialogContent
          overlayClassName="bg-black/40 backdrop-blur-sm dark:bg-black/60"
          showCloseButton={false}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 max-w-3xl lg:max-w-[860px] w-[95vw] rounded-md bg-card text-card-foreground border border-border shadow-2xl gap-0 outline-none max-h-[90vh] overflow-hidden flex flex-col p-0 font-sans"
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
            stagedCount={questions.length}
            onClose={onClose}
            onAddAnother={handleOpenAdd}
            onUploadAll={handleUploadAll}
          />
        </DialogContent>
      </Dialog>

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

export default AddQuestionsDialog;
