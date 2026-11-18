import React from "react";
import BulkParaphraseDialog from "../dialog/BulkParaphraseDialog";
import { QuestionMetaFields } from "./QuestionMetaFields";
import {
  QuestionFormatSelector,
  type QuestionFormat,
} from "./QuestionFormatSelector";
import { QuestionAnswersSection } from "./QuestionAnswersSection";
import { QuestionStemSection } from "./QuestionStemSection";
import { QuestionCaseStudyToggle } from "./QuestionCaseStudyAndFeedbackSection";
import { IndividualQuestionActionBar } from "./IndividualQuestionActionBar";
import { useIndividualQuestionForm } from "./useIndividualQuestionForm";
import { BookOpen } from "lucide-react";

interface IndividualQuestionFormProps {
  questionId?: string;
  isEditMode?: boolean;
  onSuccessNavigate: () => void;
  onCancel: () => void;
}

export function IndividualQuestionForm({
  questionId,
  isEditMode = false,
  onSuccessNavigate,
  onCancel,
}: IndividualQuestionFormProps) {
  const {
    authorName,
    categoryId,
    setCategoryId,
    topic,
    setTopic,
    difficulty,
    setDifficulty,
    format,
    setFormat,
    questionWording,
    setQuestionWording,
    imageUrl,
    setImageUrl,
    status,
    isCaseStudy,
    setIsCaseStudy,
    feedback,
    setFeedback,
    mcqChoices,
    mcqChoiceImages,
    mcqCorrectIndex,
    setMcqCorrectIndex,
    handleMcqChoiceChange,
    handleChoiceImageChange,
    handleAddChoice,
    handleRemoveChoice,
    tfCorrect,
    setTfCorrect,
    saCorrectAnswer,
    setSaCorrectAnswer,
    isParaphraseOpen,
    setIsParaphraseOpen,
    originalBackup,
    isNotOriginalQuestion,
    handleOpenParaphraser,
    handleApplyParaphrase,
    handleRestoreOriginal,
    isSubmitting,
    handleSubmit,
  } = useIndividualQuestionForm({
    questionId,
    isEditMode,
    onSuccessNavigate,
  });

  return (
    <>
      <form onSubmit={handleSubmit} className="w-full flex-1 min-h-0 flex flex-col font-sans">
        {/* Single Master Card - fills remaining space without empty white void below */}
        <div className="bg-card border border-border/80 rounded-2xl shadow-xs overflow-hidden flex flex-col flex-1 min-h-0">
          {/* Card Header Strip */}
          <div className="p-4 sm:p-5 border-b border-border/70 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
                <BookOpen size={16} className="stroke-[2.5]" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-foreground tracking-tight">
                  {isEditMode
                    ? "Curriculum Item Revision Desk"
                    : "Question Specification & Drafting"}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Configure curriculum classification, formulate testing prompt, and designate answer key.
                </p>
              </div>
            </div>

            {isEditMode && status && (
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 self-start sm:self-center">
                {status}
              </span>
            )}
          </div>

          {/* Card Body with Divider-Separated Sections - smoothly scrolls internally */}
          <div className="p-4 sm:p-6 flex flex-col gap-6 divide-y divide-border/60 flex-1 min-h-0 overflow-y-auto">
            {/* Section 1: Curriculum & Benchmark Classification */}
            <div className="flex flex-col gap-3.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  1. Curriculum & Benchmark Classification
                </span>
              </div>

              {/* Subject, Topic, Difficulty Selectors */}
              <QuestionMetaFields
                categoryId={categoryId}
                onCategoryChange={setCategoryId}
                topic={topic}
                onTopicChange={setTopic}
                difficulty={difficulty}
                onDifficultyChange={setDifficulty}
              />

              {/* Question Format Selector */}
              <QuestionFormatSelector
                format={(format as QuestionFormat) || "MCQ"}
                onFormatChange={(fmt) => setFormat(fmt)}
              />

              {/* Case Study Designation */}
              <QuestionCaseStudyToggle
                isCaseStudy={isCaseStudy}
                onCaseStudyChange={setIsCaseStudy}
              />
            </div>

            {/* Section 2: Question Statement & Rationale (matching attached photo) */}
            <div className="pt-6 flex flex-col gap-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    2. Question Stem & Rationale
                  </span>
                </div>
                <span className="text-[11px] text-muted-foreground hidden sm:inline">
                  Supports bold, italic, underline, subscript, and superscript
                </span>
              </div>

              <QuestionStemSection
                questionWording={questionWording}
                setQuestionWording={setQuestionWording}
                feedback={feedback}
                setFeedback={setFeedback}
                imageUrl={imageUrl}
                setImageUrl={setImageUrl}
                isNotOriginalQuestion={isNotOriginalQuestion}
                onRestoreOriginal={handleRestoreOriginal}
                placeholder={
                  isCaseStudy
                    ? "Formulate the case study scenario, patient history, clinical/lab findings, and question prompt."
                    : "What is the primary source of coral calcium?"
                }
                feedbackPlaceholder={
                  isCaseStudy
                    ? "Description / Clinical Rationale (Optional) - Explain diagnostic reasoning for this case study..."
                    : "Description (Optional)"
                }
              />
            </div>

            {/* Section 3: Answer Options & Scoring Key */}
            <div className="pt-6 flex flex-col gap-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    3. Answer Choices & Scoring Key
                  </span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  Select the radio button of the correct answer
                </span>
              </div>

              <QuestionAnswersSection
                format={(format as QuestionFormat) || "MCQ"}
                mcqChoices={mcqChoices}
                mcqChoiceImages={mcqChoiceImages}
                mcqCorrectIndex={mcqCorrectIndex}
                onMcqChoiceChange={handleMcqChoiceChange}
                onChoiceImageChange={handleChoiceImageChange}
                onSetMcqCorrectIndex={setMcqCorrectIndex}
                onAddMcqChoice={handleAddChoice}
                onRemoveMcqChoice={handleRemoveChoice}
                tfCorrect={tfCorrect}
                onTfCorrectChange={setTfCorrect}
                saCorrectAnswer={saCorrectAnswer}
                onSaCorrectAnswerChange={setSaCorrectAnswer}
              />
            </div>
          </div>

          {/* Integrated Card Footer / Action Bar: Pinned directly at bottom of card */}
          <div className="p-3.5 px-4 sm:px-6 border-t border-border/80 bg-muted/25 shrink-0 bg-card">
            <IndividualQuestionActionBar
              isEditMode={isEditMode}
              status={status}
              isSubmitting={isSubmitting}
              isNotOriginalQuestion={isNotOriginalQuestion}
              authorName={authorName}
              onCancel={onCancel}
              onRestoreOriginal={handleRestoreOriginal}
              onOpenParaphraser={handleOpenParaphraser}
            />
          </div>
        </div>
      </form>

      {/* AI Question Paraphraser Modal */}
      <BulkParaphraseDialog
        open={isParaphraseOpen}
        onOpenChange={setIsParaphraseOpen}
        selectedQuestions={[
          {
            id: questionId || "active-form-question",
            question: originalBackup?.question || questionWording,
            topic: topic || "General",
            difficulty: (difficulty as any) || "MEDIUM",
            type: (format as any) || "MCQ",
          } as any,
        ]}
        onApplyToForm={handleApplyParaphrase}
      />
    </>
  );
}

export default IndividualQuestionForm;
