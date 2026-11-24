import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import { type Question, UserRole, QuestionStatus } from "@/types/question";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/reui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Frame, FramePanel } from "@/components/reui/frame";
import { Tag, Image as ImageIcon, BookOpen } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { showFeedback } from "@/components/modal";
import { openEditQuestion } from "@/store/QuestionBankStore";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ReviewTableActionsDropdown } from "./ReviewTableActionsDropdown";
import { ReviewTableSkeleton } from "./ReviewTableSkeleton";
import { ReviewTableEmpty } from "./ReviewTableEmpty";
import { ReviewTableError } from "./ReviewTableError";
import { cn } from "@/lib/utils";

interface ReviewQuestionsTableProps {
  questions: Question[];
  isLoading: boolean;
  isError?: boolean;
  onSelectQuestion: (question: Question, index: number) => void;
  selectedAuthor?: any;
  onRefresh?: () => void;
  selectedIds: string[];
  onSelectedIdsChange: (ids: string[]) => void;
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
  pagination?: React.ReactNode;
}

export function ReviewQuestionsTable({
  questions,
  isLoading,
  isError = false,
  onSelectQuestion,
  selectedAuthor,
  onRefresh,
  selectedIds,
  onSelectedIdsChange,
  onResetFilters,
  hasActiveFilters = false,
  pagination,
}: ReviewQuestionsTableProps) {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null);

  const currentUserId = (auth as any)?.data?.user?.id;
  const currentUserRole = (auth as any)?.data?.user?.role;

  // Single Quick Approve Mutation
  const singleApproveMutation = useMutation({
    mutationFn: async (id: string) => {
      await axiosPrivate.post("/questions/bulk/approve", { ids: [id] });
    },
    onSuccess: () => {
      showFeedback.success("Question approved successfully!");
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      queryClient.invalidateQueries({ queryKey: ["pendingReviewAuthors"] });
      onRefresh?.();
    },
    onError: (err: any) => {
      showFeedback.error(
        err.response?.data?.message || "Failed to approve question."
      );
    },
  });

  // Single Delete Mutation
  const singleDeleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await axiosPrivate.post("/questions/bulk/delete", { ids: [id] });
    },
    onSuccess: () => {
      showFeedback.success("Question deleted successfully.");
      setIsDeleteDialogOpen(false);
      setSingleDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      queryClient.invalidateQueries({ queryKey: ["pendingReviewAuthors"] });
      onRefresh?.();
    },
    onError: (err: any) => {
      showFeedback.error(
        err.response?.data?.message || "Failed to delete question."
      );
    },
  });

  const isAllSelected =
    questions.length > 0 && selectedIds.length === questions.length;
  const isSomeSelected =
    selectedIds.length > 0 && selectedIds.length < questions.length;

  const handleToggleSelectAll = (checked: boolean) => {
    if (!checked) {
      onSelectedIdsChange([]);
    } else {
      onSelectedIdsChange(questions.map((q) => q.id));
    }
  };

  const handleToggleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      onSelectedIdsChange([...selectedIds, id]);
    } else {
      onSelectedIdsChange(selectedIds.filter((item) => item !== id));
    }
  };

  const handleDeleteSingle = (id: string) => {
    setSingleDeleteId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (singleDeleteId) {
      singleDeleteMutation.mutate(singleDeleteId);
    }
  };

  return (
    <TooltipProvider delayDuration={150}>
      <Frame variant="default" className="w-full p-0 rounded-none border-none font-sans">
        <FramePanel className="p-0">
          {isError ? (
            <ReviewTableError onRetry={onRefresh} />
          ) : !isLoading && questions.length === 0 ? (
            <ReviewTableEmpty
              onResetFilters={onResetFilters}
              hasActiveFilters={hasActiveFilters}
              selectedAuthorName={selectedAuthor?.name}
            />
          ) : (
            <div className="overflow-x-auto w-full">
              <Table className="w-full text-left text-xs">
                <TableHeader className="bg-muted/40">
                  <TableRow className="hover:bg-transparent border-b border-foreground/10">
                    {/* Checkbox */}
                    <TableHead className="w-10 px-4 py-2 select-none">
                      <Checkbox
                        checked={
                          isAllSelected
                            ? true
                            : isSomeSelected
                            ? "indeterminate"
                            : false
                        }
                        onCheckedChange={handleToggleSelectAll}
                        aria-label="Select all questions"
                      />
                    </TableHead>
                    {/* Question Stem */}
                    <TableHead className="py-2 px-4 text-xs font-semibold text-muted-foreground select-none min-w-[280px]">
                      Question Stem
                    </TableHead>
                    {/* Submitting Author */}
                    <TableHead className="hidden sm:table-cell py-2 px-4 text-xs font-semibold text-muted-foreground select-none w-48">
                      Submitting Faculty
                    </TableHead>
                    {/* Type */}
                    <TableHead className="hidden lg:table-cell py-2 px-4 text-xs font-semibold text-muted-foreground select-none w-32">
                      Type
                    </TableHead>
                    {/* Difficulty */}
                    <TableHead className="hidden md:table-cell py-2 px-4 text-xs font-semibold text-muted-foreground select-none w-28">
                      Difficulty
                    </TableHead>
                    {/* Status */}
                    <TableHead className="hidden md:table-cell py-2 px-4 text-xs font-semibold text-muted-foreground select-none w-32">
                      Status
                    </TableHead>
                    {/* Actions */}
                    <TableHead className="py-2 px-4 text-right text-xs font-semibold text-muted-foreground select-none w-20">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody className="divide-y divide-foreground/10">
                  {isLoading ? (
                    <ReviewTableSkeleton rowCount={5} />
                  ) : (
                    questions.map((question, index) => {
                      const isSelected = selectedIds.includes(question.id);
                      const qContent =
                        (question as any).question ||
                        question.text ||
                        "Untitled Question";
                      const subjectName =
                        question.category?.name ||
                        (question as any).subject?.name;
                      const topicName = question.topic;
                      const hasPromptImage = Boolean(question.imageUrl);
                      const hasChoiceImages = Boolean(
                        (question as any).choiceImages?.some(
                          (img: string) => img && img.trim()
                        )
                      );

                      // Author Info
                      const authorObj =
                        typeof question.author === "object"
                          ? (question.author as any)
                          : null;
                      const authorName =
                        authorObj?.name ||
                        authorObj?.fullName ||
                        selectedAuthor?.name ||
                        "Faculty Author";
                      const authorEmail =
                        authorObj?.email || selectedAuthor?.email || "";
                      const authorInitials = authorName
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")
                        .substring(0, 2)
                        .toUpperCase();

                      // Difficulty variant
                      const difficulty = (
                        question.difficulty || "MEDIUM"
                      ).toUpperCase();
                      const diffVariant =
                        difficulty === "EASY"
                          ? "success-light"
                          : difficulty === "HARD"
                          ? "destructive-light"
                          : "warning-light";

                      // Status variant & label
                      const status = (
                        question.status || "PENDING_REVIEW"
                      ).toUpperCase();
                      const statusVariant =
                        status === "APPROVED"
                          ? "success-light"
                          : status === "REJECTED"
                          ? "destructive-light"
                          : "warning-light";
                      const statusLabel =
                        status === "PENDING_REVISION"
                          ? "Needs Revision"
                          : status === "PENDING_REVIEW"
                          ? "Pending Review"
                          : status.replace(/_/g, " ");

                      // Type label
                      const typeLabel =
                        question.type === "MCQ"
                          ? "Multiple Choice"
                          : question.type === "TRUE_FALSE"
                          ? "True / False"
                          : question.type === "SHORT_ANSWER"
                          ? "Short Answer"
                          : String(question.type || "Standard").replace(/_/g, " ");

                      return (
                        <TableRow
                          key={question.id}
                          data-state={isSelected ? "selected" : undefined}
                          className={cn(
                            "hover:bg-muted/40 transition-colors group border-b border-foreground/10",
                            isSelected && "bg-muted/40"
                          )}
                        >
                          {/* Checkbox */}
                          <TableCell className="w-10 px-4 py-2.5">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) =>
                                handleToggleSelectRow(question.id, !!checked)
                              }
                              aria-label={`Select question ${question.id}`}
                            />
                          </TableCell>

                          {/* Question Stem */}
                          <TableCell className="py-2.5 px-4">
                            <div className="flex flex-col gap-1.5 min-w-0 max-w-[500px]">
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectQuestion(question, index)
                                }
                                className="text-left text-xs font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 cursor-pointer leading-snug"
                                title={qContent}
                              >
                                {qContent}
                              </button>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {subjectName && (
                                  <Badge
                                    variant="outline"
                                    className="gap-1 font-semibold text-primary border-primary/25 bg-primary/5 shrink-0"
                                  >
                                    <BookOpen
                                      className="size-2.5 text-primary"
                                      aria-hidden="true"
                                    />
                                    <span className="truncate max-w-[130px]">
                                      {subjectName}
                                    </span>
                                  </Badge>
                                )}
                                {topicName && (
                                  <Badge
                                    variant="outline"
                                    className="gap-1 font-normal text-muted-foreground border-border bg-muted/30 shrink-0"
                                  >
                                    <Tag
                                      className="size-2.5 text-muted-foreground/70"
                                      aria-hidden="true"
                                    />
                                    <span className="truncate max-w-[130px]">
                                      {topicName}
                                    </span>
                                  </Badge>
                                )}
                                {question.isCaseStudy && (
                                  <Badge
                                    variant="warning-light"
                                    className="font-medium shrink-0"
                                  >
                                    Case Study
                                  </Badge>
                                )}
                                {(hasPromptImage || hasChoiceImages) && (
                                  <Badge
                                    variant="outline"
                                    className="gap-1 font-normal text-muted-foreground border-border shrink-0"
                                  >
                                    <ImageIcon
                                      className="size-2.5"
                                      aria-hidden="true"
                                    />
                                    <span>Image</span>
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </TableCell>

                          {/* Submitting Faculty */}
                          <TableCell className="hidden sm:table-cell py-2.5 px-4">
                            <div className="flex items-center gap-2 min-w-0">
                              <Avatar className="size-6 border border-primary/20 shrink-0">
                                <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-bold">
                                  {authorInitials}
                                </AvatarFallback>
                              </Avatar>
                              <div className="min-w-0 leading-tight">
                                <span className="text-xs font-medium text-foreground block truncate max-w-[140px]">
                                  {authorName}
                                </span>
                                {authorEmail && (
                                  <span className="text-[10px] text-muted-foreground block truncate max-w-[140px]">
                                    {authorEmail}
                                  </span>
                                )}
                              </div>
                            </div>
                          </TableCell>

                          {/* Type */}
                          <TableCell className="hidden lg:table-cell py-2.5 px-4 text-xs text-muted-foreground whitespace-nowrap">
                            {typeLabel}
                          </TableCell>

                          {/* Difficulty */}
                          <TableCell className="hidden md:table-cell py-2.5 px-4">
                            <Badge
                              variant={diffVariant}
                              className="capitalize font-medium shrink-0"
                            >
                              {difficulty.toLowerCase()}
                            </Badge>
                          </TableCell>

                          {/* Status */}
                          <TableCell className="hidden md:table-cell py-2.5 px-4">
                            <Badge
                              variant={statusVariant}
                              className="font-medium shrink-0"
                            >
                              {statusLabel}
                            </Badge>
                          </TableCell>

                          {/* Actions */}
                          <TableCell className="py-2.5 px-4 text-right">
                            <ReviewTableActionsDropdown
                              question={question}
                              currentUserId={currentUserId}
                              currentUserRole={currentUserRole}
                              onView={() => onSelectQuestion(question, index)}
                              onOpenDesk={() =>
                                onSelectQuestion(question, index)
                              }
                              onQuickApprove={() =>
                                singleApproveMutation.mutate(question.id)
                              }
                              onEdit={() =>
                                openEditQuestion(question)
                              }
                              onDelete={() => handleDeleteSingle(question.id)}
                              isApproving={singleApproveMutation.isPending}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Integrated Pagination Footer */}
          {pagination}
        </FramePanel>
      </Frame>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent className="font-sans">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-sm font-bold text-foreground">
              Delete Question?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Are you sure you want to permanently delete this question from the review queue? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer text-xs">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={singleDeleteMutation.isPending}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground cursor-pointer text-xs font-semibold"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  );
}

export default ReviewQuestionsTable;
