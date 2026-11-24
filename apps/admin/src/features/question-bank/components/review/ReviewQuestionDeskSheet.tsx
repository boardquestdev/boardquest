import React, { useState } from "react";
import {
  Sparkles,
  BookOpen,
  Tag,
  ArrowLeft,
  ArrowRight,
  Edit3,
  CheckCircle2,
  Keyboard,
  FileQuestion,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import { Spinner } from "@/components/ui/spinner";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import type { Question } from "@/types/question";
import { QuestionStatus } from "@/types/question";
import { getCognitiveLevelMapping } from "@/utils/cognitiveLevel";
import { getDifficultyColor, getStatusColor } from "@/utils/style";
import QuestionCommentsPanel from "../QuestionCommentsPanel";
import FastReviewShortcutsModal from "./FastReviewShortcutsModal";
import {
  useFastReviewNavigation,
  extractQuestionDisplayData,
} from "./fast-review";
import FastReviewChoicesSection from "./fast-review/FastReviewChoicesSection";

export interface ReviewQuestionDeskSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  questions: Question[];
  initialQuestionId?: string | null;
  onRefresh?: () => void;
}

export function ReviewQuestionDeskSheet({
  open,
  onOpenChange,
  questions,
  initialQuestionId,
  onRefresh,
}: ReviewQuestionDeskSheetProps) {
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  const {
    currentIndex,
    activeQuestion,
    totalQuestions,
    isApproving,
    handleNext,
    handlePrev,
    handleApprove,
    handleEdit,
  } = useFastReviewNavigation({
    questions,
    initialQuestionId,
    onRefresh,
    onBackToTable: () => onOpenChange(false),
    onOpenShortcuts: () => setIsShortcutsOpen(true),
  });

  if (!open) return null;

  const displayData = activeQuestion
    ? extractQuestionDisplayData(activeQuestion)
    : null;

  const cognitiveInfo = activeQuestion
    ? getCognitiveLevelMapping(activeQuestion.difficulty)
    : null;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="w-full data-[side=right]:w-full data-[side=right]:max-w-2xl data-[side=right]:sm:max-w-2xl data-[side=right]:lg:max-w-4xl data-[side=right]:xl:max-w-5xl sm:max-w-2xl lg:max-w-4xl xl:max-w-5xl p-0 flex flex-col gap-0 overflow-hidden bg-background text-foreground font-sans border-l border-border"
        >
          {!activeQuestion || !displayData ? (
            <div className="p-8 flex items-center justify-center flex-1">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia>
                    <FileQuestion
                      className="size-8 text-muted-foreground/60"
                      aria-hidden="true"
                    />
                  </EmptyMedia>
                  <EmptyTitle>No Questions in Queue</EmptyTitle>
                  <EmptyDescription>
                    All pending questions in this review queue have been processed or approved.
                  </EmptyDescription>
                </EmptyHeader>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                  className="mt-3 cursor-pointer"
                >
                  Return to Table
                </Button>
              </Empty>
            </div>
          ) : (
            <>
              {/* Header */}
              <SheetHeader className="p-4 sm:p-5 border-b border-border bg-muted/20 shrink-0">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3 pr-8">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <SheetTitle className="text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
                        <span className="rounded-md bg-card px-2 py-0.5 text-[11px] font-mono font-extrabold tracking-wider text-foreground border border-border shadow-2xs">
                          Q-{activeQuestion.id.slice(-6).toUpperCase()}
                        </span>
                        <span className="text-muted-foreground/60">&bull;</span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          Question {currentIndex + 1} of {totalQuestions}
                        </span>
                      </SheetTitle>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => setIsShortcutsOpen(true)}
                      className="text-xs text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer h-7 px-2"
                      title="View keyboard shortcuts (?)"
                    >
                      <Keyboard className="size-3.5" />
                      <span className="hidden sm:inline">Shortcuts</span>
                      <kbd className="px-1 py-0.2 bg-muted text-[10px] font-mono rounded border border-border">
                        ?
                      </kbd>
                    </Button>
                  </div>

                  {/* Metadata Badges Strip */}
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {displayData.subjectName && (
                      <Badge
                        variant="outline"
                        className="text-[11px] font-bold bg-primary/10 border-primary/20 text-primary gap-1 py-0"
                      >
                        <BookOpen size={11} />
                        <span>{displayData.subjectName}</span>
                      </Badge>
                    )}

                    {displayData.topicName && (
                      <Badge
                        variant="outline"
                        className="text-[11px] font-medium bg-muted border-border text-muted-foreground gap-1 py-0"
                      >
                        <Tag size={10} className="text-muted-foreground/60" />
                        <span>{displayData.topicName}</span>
                      </Badge>
                    )}

                    {activeQuestion.isCaseStudy && (
                      <Badge
                        variant="warning-light"
                        className="text-[10px] font-bold uppercase tracking-wider gap-1 py-0"
                      >
                        <BookOpen size={11} className="stroke-[2.5]" />
                        <span>Case Study</span>
                      </Badge>
                    )}

                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-wider py-0",
                        getDifficultyColor(activeQuestion.difficulty)
                      )}
                    >
                      {activeQuestion.difficulty || "MEDIUM"}
                    </Badge>

                    {cognitiveInfo && (
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-wider py-0",
                          cognitiveInfo.badgeClass
                        )}
                        title={`Cognitive Focus: ${cognitiveInfo.typicalFocus} (${cognitiveInfo.fullTitle})`}
                      >
                        {cognitiveInfo.label}
                      </Badge>
                    )}

                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-wider py-0",
                        getStatusColor(displayData.displayStatus)
                      )}
                    >
                      {displayData.displayStatus}
                    </Badge>
                  </div>
                </div>

                <SheetDescription className="sr-only">
                  Review question {activeQuestion.id} stem, choices, rationale, and discussion.
                </SheetDescription>
              </SheetHeader>

              {/* Scrollable Content Body */}
              <ScrollArea className="flex-1 min-h-0 bg-background overflow-x-hidden">
                <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
                  {/* Left Column: Question Details (7 Cols on desktop) */}
                  <div className="lg:col-span-7 flex flex-col gap-4">
                    {/* Stem */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        Question Stem
                      </span>
                      <p className="text-sm font-bold text-foreground leading-relaxed whitespace-pre-wrap">
                        {displayData.questionContent}
                      </p>
                    </div>

                    {/* Question Image Attachment */}
                    {displayData.imageUrl && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          Question Image Attachment
                        </span>
                        <div className="p-2 bg-muted/20 border border-border rounded-md flex items-center justify-center max-h-[280px] overflow-hidden">
                          <img
                            src={displayData.imageUrl}
                            alt="Question attachment"
                            className="max-h-[260px] w-auto max-w-full rounded-md object-contain border border-border"
                          />
                        </div>
                      </div>
                    )}

                    {/* Choices / Options */}
                    <FastReviewChoicesSection
                      choicesList={displayData.choicesList}
                      choiceImages={displayData.choiceImages}
                      correctAnswer={displayData.correctAnswer}
                    />

                    {/* Rationale / Explanation */}
                    {displayData.rationale && (
                      <div className="mt-1 p-3.5 rounded-md bg-primary/5 border border-primary/20 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-primary">
                          <Sparkles size={14} />
                          <span className="text-xs font-bold uppercase tracking-wider">
                            Medical Rationale &amp; Explanation
                          </span>
                        </div>
                        <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                          {displayData.rationale}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Integrated Comments & Discussion Panel (5 Cols on desktop) */}
                  <div className="lg:col-span-5 flex flex-col gap-3">
                    <QuestionCommentsPanel
                      questionId={activeQuestion.id}
                      questionStatus={activeQuestion.status}
                      onOpenShortcuts={() => setIsShortcutsOpen(true)}
                    />
                  </div>
                </div>
              </ScrollArea>

              {/* Action Footer */}
              <div className="p-3 px-4 sm:px-6 border-t border-border bg-muted/30 shrink-0 flex flex-wrap items-center justify-between gap-3">
                {/* Previous / Next buttons */}
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    className="h-8 px-3 rounded-md text-xs font-semibold border-border bg-card hover:bg-accent text-foreground gap-1.5 cursor-pointer disabled:opacity-40"
                  >
                    <ArrowLeft size={13} />
                    <span>Previous</span>
                    <kbd className="hidden sm:inline-block px-1 bg-muted text-[9px] font-mono rounded border border-border">
                      K
                    </kbd>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleNext}
                    disabled={currentIndex === totalQuestions - 1}
                    className="h-8 px-3 rounded-md text-xs font-semibold border-border bg-card hover:bg-accent text-foreground gap-1.5 cursor-pointer disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ArrowRight size={13} />
                    <kbd className="hidden sm:inline-block px-1 bg-muted text-[9px] font-mono rounded border border-border">
                      J
                    </kbd>
                  </Button>

                  <span className="text-xs text-muted-foreground font-mono tabular-nums ml-1">
                    {currentIndex + 1} / {totalQuestions}
                  </span>
                </div>

                {/* Edit and Approve Buttons */}
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleEdit}
                    className="h-8 px-3 rounded-md text-xs font-semibold border-border bg-card hover:bg-accent text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Edit3 size={13} />
                    <span>Edit</span>
                    <kbd className="hidden sm:inline-block px-1 bg-muted text-[9px] font-mono rounded border border-border">
                      E
                    </kbd>
                  </Button>

                  <Button
                    type="button"
                    variant="success"
                    size="sm"
                    onClick={handleApprove}
                    disabled={
                      isApproving ||
                      activeQuestion.status === QuestionStatus.APPROVED
                    }
                    className="h-8 px-4 rounded-md text-xs font-bold gap-1.5 cursor-pointer shadow-2xs disabled:opacity-50"
                  >
                    {isApproving ? (
                      <Spinner size="xs" variant="current" />
                    ) : (
                      <CheckCircle2 size={14} />
                    )}
                    <span>Approve &amp; Next</span>
                    <kbd className="hidden sm:inline-block px-1.5 bg-emerald-700/80 text-white text-[9px] font-mono rounded">
                      A
                    </kbd>
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Keyboard Shortcuts Dialog */}
      <FastReviewShortcutsModal
        open={isShortcutsOpen}
        onOpenChange={setIsShortcutsOpen}
      />
    </>
  );
}

export default ReviewQuestionDeskSheet;
