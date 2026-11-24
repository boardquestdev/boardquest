import { useState, useEffect } from "react";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { useQueryClient } from "@tanstack/react-query";
import { showFeedback } from "@/components/modal";
import { useQuestionListStore } from "@/store/QuestionListStore";
import type { StagedQuestion, AddQuestionsDialogProps } from "./types";

export function useAddQuestionsDialog({
  open,
  onClose,
  defaultCategoryId = "",
  defaultCategoryName = "",
  defaultIsCaseStudy = false,
  onSuccess,
}: AddQuestionsDialogProps) {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  const [questions, setQuestions] = useState<StagedQuestion[]>([]);
  const [editingQuestion, setEditingQuestion] = useState<StagedQuestion | null>(null);
  const [isEditorModalOpen, setIsEditorModalOpen] = useState(false);
  const [showFileImport, setShowFileImport] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // Reset state when dialog is freshly opened
  useEffect(() => {
    if (open) {
      setQuestions([]);
      setEditingQuestion(null);
      setIsEditorModalOpen(false);
      setShowFileImport(false);
      setIsPending(false);
      setIsSavingDraft(false);
    }
  }, [open]);

  const handleOpenAdd = () => {
    setEditingQuestion(null);
    setIsEditorModalOpen(true);
  };

  const handleOpenEdit = (q: StagedQuestion) => {
    setEditingQuestion(q);
    setIsEditorModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    showFeedback.info("Question removed from queue.");
  };

  const handleReorderQuestions = (newOrder: StagedQuestion[]) => {
    setQuestions(newOrder);
  };

  const handleSaveStagedQuestion = (staged: StagedQuestion, keepOpen: boolean) => {
    setQuestions((prev) => {
      const existingIndex = prev.findIndex((q) => q.id === staged.id);
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = staged;
        return next;
      }
      return [...prev, staged];
    });

    if (keepOpen) {
      setEditingQuestion(null);
      showFeedback.success(`Question added to queue (${questions.length + 1} queued).`);
    } else {
      setIsEditorModalOpen(false);
      setEditingQuestion(null);
      showFeedback.success("Question saved to queue.");
    }
  };

  const handleImportQuestions = (imported: StagedQuestion[]) => {
    if (!imported.length) return;
    setQuestions((prev) => [...prev, ...imported]);
    setShowFileImport(false);
    showFeedback.success(`Added ${imported.length} question(s) to queue.`);
  };

  const handleBatchSubmit = async (isDraft: boolean) => {
    if (questions.length === 0) {
      showFeedback.warning(
        isDraft
          ? "Please add at least one question to save as draft."
          : "Please add at least one question to upload."
      );
      return;
    }

    if (isDraft) {
      setIsSavingDraft(true);
    } else {
      setIsPending(true);
    }

    try {
      const CHUNK_SIZE = 15;
      const chunks: StagedQuestion[][] = [];
      for (let i = 0; i < questions.length; i += CHUNK_SIZE) {
        chunks.push(questions.slice(i, i + CHUNK_SIZE));
      }

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const isLastChunk = i === chunks.length - 1;

        const payloadQuestions = chunk.map((q) => ({
          question: q.question,
          imageUrl: q.imageUrl,
          type: q.type || q.questionType || "MCQ",
          subject: q.subject || q.categoryName,
          subjectId: q.subjectId || q.categoryId,
          categoryId: q.categoryId || q.subjectId || defaultCategoryId,
          categoryName: q.categoryName || q.subject,
          topic: q.topic || "General",
          difficulty: q.difficulty || "MEDIUM",
          cognitiveLevel: q.cognitiveLevel || (q.difficulty === "HARD" ? "HOTS" : "LOTS"),
          correctAnswer: q.correctAnswer,
          choices: q.choices,
          choiceImages: q.choiceImages || [],
          isCaseStudy: Boolean(q.isCaseStudy),
          feedback: q.feedback || q.description || "",
          status: isDraft ? "DRAFT" : undefined,
        }));

        const targetCatId = defaultCategoryId || chunk[0]?.categoryId || chunk[0]?.subjectId;

        await axiosPrivate.post("/questions/bulk-upload", {
          questions: payloadQuestions,
          categoryId: targetCatId,
          status: isDraft ? "DRAFT" : undefined,
          silentNotification: isDraft || !isLastChunk,
        });
      }

      // Invalidate relevant queries
      useQuestionListStore.getState().resetPagination();
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-questions"] });
      queryClient.invalidateQueries({ queryKey: ["pendingReviewAuthors"] });
      queryClient.invalidateQueries({ queryKey: ["questionStats"] });
      queryClient.invalidateQueries({ queryKey: ["my-encoding-progress"] });
      queryClient.invalidateQueries({ queryKey: ["encoding-tracker-overview"] });

      if (isDraft) {
        showFeedback.success(`Successfully saved ${questions.length} question(s) as draft!`);
      } else {
        showFeedback.success(`Successfully uploaded ${questions.length} question(s)!`);
      }
      onSuccess?.();
      onClose();
    } catch (err: any) {
      showFeedback.error(
        err.response?.data?.message ||
          (isDraft ? "Failed to save draft." : "Failed to upload questions.")
      );
    } finally {
      setIsPending(false);
      setIsSavingDraft(false);
    }
  };

  const handleUploadAll = () => handleBatchSubmit(false);
  const handleSaveDraft = () => handleBatchSubmit(true);

  return {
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
  };
}
