import React, { useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  HelpCircle,
  RotateCcw,
} from "lucide-react";
import useAuth from "@/hooks/useAuth";
import {
  generateQuestionsPdfHtml,
  printQuestionsPdf,
  normalizeQuestionType,
  exportQuestionsWithJsPdf,
} from "../services/questionPdfExportService";
import { showFeedback } from "@/components/modal";
import { useQuestionExportStore } from "../store/questionExportStore";
import { useAllApprovedQuestionsExport } from "../api/useAllApprovedQuestionsExport";

export default function ExportQuestionsPdfPage() {
  const [searchParams] = useSearchParams();
  const { auth } = useAuth();
  const currentUserName = (auth as any)?.data?.user?.name || "Faculty Reviewer";

  // URL parameters if opened with preset filters
  const initialCategoryParam = searchParams.get("category") || "ALL";
  const initialTypeParam = searchParams.get("type") || "ALL";
  const initialDifficultyParam = searchParams.get("difficulty") || "ALL";

  // Document format options & filter states from store
  const {
    mode,
    includeExplanations,
    includeMetadata,
    filterType,
    setFilterType,
    filterSubject,
    setFilterSubject,
    filterTopic,
    filterDifficulty,
    setFilterDifficulty,
    filterAuthor,
    resetFilters,
    isPrinting,
    setIsPrinting,
  } = useQuestionExportStore();

  // Set initial query parameters on mount once if provided
  useEffect(() => {
    if (initialCategoryParam && initialCategoryParam !== "ALL") {
      setFilterSubject(initialCategoryParam);
    }
    if (initialTypeParam && initialTypeParam !== "ALL") {
      setFilterType(initialTypeParam);
    }
    if (initialDifficultyParam && initialDifficultyParam !== "ALL") {
      setFilterDifficulty(initialDifficultyParam);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load all approved questions
  const { data: allQuestions, isLoading } = useAllApprovedQuestionsExport();
  const rawQuestions = useMemo(() => allQuestions || [], [allQuestions]);

  // Active questions filtered by all 5 criteria in real-time
  const activeQuestions = useMemo(() => {
    return rawQuestions.filter((q) => {
      // 1. Question Type filter
      if (filterType !== "ALL") {
        const norm = normalizeQuestionType(q.type);
        if (norm !== filterType) return false;
      }

      // 2. Subject filter
      if (filterSubject !== "ALL") {
        const subId =
          q.subjectId ||
          q.categoryId ||
          q.subject?.id ||
          q.category?.id ||
          q.subject?.name ||
          q.category?.name;
        if (subId !== filterSubject) return false;
      }

      // 3. Topic filter
      if (filterTopic !== "ALL") {
        const topic = (q.topic || "").trim() || "Core Concept";
        if (topic !== filterTopic) return false;
      }

      // 4. Difficulty filter
      if (filterDifficulty !== "ALL") {
        const diff = (q.difficulty || "MEDIUM").toUpperCase();
        if (diff !== filterDifficulty) return false;
      }

      // 5. Author filter
      if (filterAuthor !== "ALL") {
        let authorKey = "unknown";
        if (typeof q.author === "object" && q.author?.name) {
          authorKey = (q.author as any).id || (q as any).authorId || q.author.name;
        } else if (typeof q.author === "string" && q.author.trim()) {
          authorKey = (q as any).authorId || q.author.trim();
        } else if ((q as any).authorName) {
          authorKey = (q as any).authorId || (q as any).authorName;
        } else if ((q as any).authorId) {
          authorKey = (q as any).authorId;
        }
        if (authorKey !== filterAuthor) return false;
      }

      return true;
    });
  }, [
    rawQuestions,
    filterType,
    filterSubject,
    filterTopic,
    filterDifficulty,
    filterAuthor,
  ]);

  const activeCount = activeQuestions.length;

  const hasActiveFilters =
    filterType !== "ALL" ||
    filterSubject !== "ALL" ||
    filterTopic !== "ALL" ||
    filterDifficulty !== "ALL" ||
    filterAuthor !== "ALL";

  const handleResetFilters = () => {
    resetFilters();
  };

  // Generated HTML for live preview and export
  const previewHtml = useMemo(() => {
    if (activeQuestions.length === 0) return "";

    let selectedCategoryName = "All Subjects (Entire Bank)";
    if (filterSubject !== "ALL") {
      const firstMatched = rawQuestions.find(
        (q) =>
          q.subjectId === filterSubject ||
          q.categoryId === filterSubject ||
          q.subject?.id === filterSubject ||
          q.category?.id === filterSubject
      );
      selectedCategoryName =
        firstMatched?.subject?.name ||
        firstMatched?.category?.name ||
        "Filtered Subject";
    }

    return generateQuestionsPdfHtml({
      title: "BoardQuest Question Bank - Approved Questions",
      subtitle: `Official compilation of ${activeCount} approved examination items`,
      questions: activeQuestions,
      mode,
      includeExplanations,
      includeMetadata,
      generatedBy: currentUserName,
      categoryName: selectedCategoryName,
    });
  }, [
    activeQuestions,
    activeCount,
    mode,
    includeExplanations,
    includeMetadata,
    currentUserName,
    filterSubject,
    rawQuestions,
  ]);

  const handlePrintOrSavePdf = useCallback(async () => {
    if (!previewHtml || activeQuestions.length === 0) {
      showFeedback.warning("No questions available to export.");
      return;
    }

    setIsPrinting(true);
    try {
      await exportQuestionsWithJsPdf(
        previewHtml,
        `Question_Bank_${activeQuestions.length}_items.pdf`
      );
      showFeedback.success(
        `PDF exported successfully! Generated ${activeQuestions.length} approved questions with jsPDF.`,
        {
          description: "Your PDF file has been downloaded to your system.",
        }
      );
    } catch (err: any) {
      console.error("jsPDF export error:", err);
      showFeedback.error(err?.message || "Failed to generate PDF with jsPDF.");
    } finally {
      setIsPrinting(false);
    }
  }, [previewHtml, activeQuestions.length, setIsPrinting]);

  // Listen for print action event dispatched from sidebar CTA
  useEffect(() => {
    const handlePrintEvent = () => {
      handlePrintOrSavePdf();
    };

    window.addEventListener("boardquest:export-questions-print-pdf", handlePrintEvent);

    return () => {
      window.removeEventListener("boardquest:export-questions-print-pdf", handlePrintEvent);
    };
  }, [handlePrintOrSavePdf]);

  return (
    <div className="flex-1 w-full h-full flex flex-col font-sans bg-background text-foreground overflow-hidden">
      {/* Main Workspace Body: Full Width Preview Canvas */}
      <div className="flex-1 w-full flex flex-col overflow-hidden bg-white">
        {/* Right Vector Preview Canvas - Full Width and Height */}
        <main className="flex-1 w-full h-full bg-white overflow-hidden relative flex flex-col">
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground p-8">
              <Loader2 className="size-9 animate-spin text-[#A70202]" />
              <p className="text-sm font-semibold text-foreground">
                Retrieving approved questions repository...
              </p>
              <p className="text-xs text-muted-foreground">
                Compiling vector typography, answer choices, and rationales for print preview.
              </p>
            </div>
          ) : activeCount === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-muted/20">
              <div className="flex flex-col items-center justify-center gap-3 text-center max-w-md p-8 bg-card border border-border rounded-md shadow-xs">
                <HelpCircle className="size-12 text-muted-foreground/40" />
                <p className="font-semibold text-foreground text-base">
                  No matching questions found
                </p>
                <p className="text-xs text-muted-foreground">
                  There are no approved questions matching the selected filter combination on the sidebar. Try resetting filters or choosing broader options.
                </p>
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResetFilters}
                    className="mt-2 text-xs font-semibold cursor-pointer gap-1.5"
                  >
                    <RotateCcw size={12} />
                    <span>Clear All Filters</span>
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <iframe
              id="boardquest-pdf-fullpage-preview"
              srcDoc={previewHtml}
              title="Question Bank PDF Preview"
              className="w-full h-full border-0 bg-white block"
            />
          )}
        </main>
      </div>
    </div>
  );
}
