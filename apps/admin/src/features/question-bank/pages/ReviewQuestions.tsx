import { useState, useEffect, useMemo } from "react";
import { Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import { showFeedback } from "@/components/modal";
import {
  usePendingReviewAuthors,
  useQuestionBank,
  FastReviewWorkspace,
  ReviewQuestionsTable,
  ReviewHeader,
  ReviewSearchFiltersBar,
  ApproveAuthorQuestionsDialog,
} from "@/features/question-bank";
import { type Question } from "@/types/question";
import { DataTablePagination } from "@/components/custom/pagination";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/reui/badge";

export default function ReviewQuestions() {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();

  const [selectedAuthorId, setSelectedAuthorId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "workspace">("table");
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    null
  );

  // Row selection state for bulk actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Pagination states
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  const {
    data: authors = [],
    isLoading: isAuthorsLoading,
    refetch: refetchAuthors,
  } = usePendingReviewAuthors({});

  // Reset selected author if author was removed from list
  useEffect(() => {
    if (authors.length > 0) {
      if (
        selectedAuthorId &&
        selectedAuthorId !== "ALL" &&
        !authors.some((a) => a.id === selectedAuthorId)
      ) {
        setSelectedAuthorId("");
      }
    } else {
      setSelectedAuthorId("");
    }
  }, [authors, selectedAuthorId]);

  const selectedAuthor = authors.find((a) => a.id === selectedAuthorId);

  const totalPendingAcrossAuthors = useMemo(
    () => authors.reduce((sum, a) => sum + a.pendingCount, 0),
    [authors]
  );

  // Filters for Main Question Fetching
  const filters = useMemo(
    () => ({
      status:
        selectedStatus === "ALL"
          ? "PENDING_REVIEW,PENDING_REVISION"
          : selectedStatus,
      search: searchTerm.trim() ? searchTerm.trim() : undefined,
      difficulty: selectedDifficulty === "ALL" ? undefined : selectedDifficulty,
      type: selectedType === "ALL" ? undefined : selectedType,
      authorId:
        selectedAuthorId && selectedAuthorId !== "ALL"
          ? selectedAuthorId
          : undefined,
      limit: 100,
    }),
    [
      selectedStatus,
      searchTerm,
      selectedDifficulty,
      selectedType,
      selectedAuthorId,
    ]
  );

  const {
    data: questionsData,
    isLoading: isQuestionsLoading,
    isError,
    refetch: refetchQuestions,
  } = useQuestionBank(filters);

  // Live queries for Tab badges
  const { data: reviewTabCountData } = useQuestionBank({
    status: "PENDING_REVIEW",
    authorId:
      selectedAuthorId && selectedAuthorId !== "ALL"
        ? selectedAuthorId
        : undefined,
    limit: 1,
  });

  const { data: revisionTabCountData } = useQuestionBank({
    status: "PENDING_REVISION",
    authorId:
      selectedAuthorId && selectedAuthorId !== "ALL"
        ? selectedAuthorId
        : undefined,
    limit: 1,
  });

  const allAwaitingCount =
    selectedAuthorId && selectedAuthor
      ? selectedAuthor.pendingCount
      : totalPendingAcrossAuthors;
  const pendingReviewCount = reviewTabCountData?.total ?? 0;
  const pendingRevisionCount = revisionTabCountData?.total ?? 0;

  const questions = questionsData?.questions || [];

  // Client-side pagination slice if backend returns up to 100
  const paginatedQuestions = useMemo(() => {
    const start = currentPageIndex * itemsPerPage;
    return questions.slice(start, start + itemsPerPage);
  }, [questions, currentPageIndex, itemsPerPage]);

  // Bulk Approve Mutation
  const bulkApproveMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await axiosPrivate.post("/questions/bulk/approve", { ids });
    },
    onSuccess: (_, ids) => {
      showFeedback.success(
        `Successfully approved ${ids.length} question${ids.length !== 1 ? "s" : ""}!`
      );
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      queryClient.invalidateQueries({ queryKey: ["pendingReviewAuthors"] });
      refetchQuestions();
      refetchAuthors();
    },
    onError: (err: any) => {
      showFeedback.error(
        err.response?.data?.message || "Failed to bulk approve questions."
      );
    },
  });

  // Bulk Delete Mutation
  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await axiosPrivate.post("/questions/bulk/delete", { ids });
    },
    onSuccess: (_, ids) => {
      showFeedback.success(
        `Successfully deleted ${ids.length} question${ids.length !== 1 ? "s" : ""}.`
      );
      setSelectedIds([]);
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      queryClient.invalidateQueries({ queryKey: ["pendingReviewAuthors"] });
      refetchQuestions();
      refetchAuthors();
    },
    onError: (err: any) => {
      showFeedback.error(
        err.response?.data?.message || "Failed to delete questions."
      );
    },
  });

  const handleSelectAuthor = (authorId: string) => {
    setSelectedAuthorId(authorId);
    setSelectedIds([]);
    setCurrentPageIndex(0);
    setViewMode("table");
    setSelectedQuestionId(null);
  };

  const handleSelectQuestion = (question: Question, _index: number) => {
    setSelectedQuestionId(question.id);
    setViewMode("workspace");
  };

  const handleBackToTable = () => {
    setViewMode("table");
  };

  const resetFilters = () => {
    setSelectedAuthorId("");
    setSearchTerm("");
    setSelectedDifficulty("ALL");
    setSelectedType("ALL");
    setSelectedStatus("ALL");
    setSelectedIds([]);
    setCurrentPageIndex(0);
  };

  const hasActiveFilters =
    (selectedAuthorId !== "" && selectedAuthorId !== "ALL") ||
    searchTerm.trim() !== "" ||
    selectedDifficulty !== "ALL" ||
    selectedType !== "ALL" ||
    selectedStatus !== "ALL";

  const handleReload = async () => {
    await queryClient.invalidateQueries({ queryKey: ["questions"] });
    await queryClient.invalidateQueries({ queryKey: ["pendingReviewAuthors"] });
    showFeedback.success("Review queue reloaded!");
  };

  return (
    <div className="flex flex-col gap-6 w-full min-h-full font-sans bg-background text-foreground pb-12 p-4 md:p-6">
      {/* Page Header matching UserHeader style */}
      <ReviewHeader
        selectedAuthor={selectedAuthor}
        totalPendingAcrossAuthors={totalPendingAcrossAuthors}
        onApproveAllForAuthor={() => setIsApproveModalOpen(true)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        hasQuestions={questions.length > 0}
      />

      {viewMode === "table" ? (
        /* Review Queue Surface: Tabs + Integrated DataGrid Frame */
        <div className="flex flex-col gap-3">
          {/* Navigation Tabs matching Users line tabs */}
          <div className="flex items-center justify-between">
            <Tabs
              value={selectedStatus}
              onValueChange={(val) => {
                setSelectedStatus(val);
                setSelectedIds([]);
                setCurrentPageIndex(0);
              }}
            >
              <TabsList variant="line" className="h-9">
                <TabsTrigger
                  value="ALL"
                  className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Clock className="size-3.5 stroke-[2]" aria-hidden="true" />
                  <span>All Submissions</span>
                  <Badge variant="secondary">
                    {allAwaitingCount}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="PENDING_REVIEW"
                  className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="size-3.5 stroke-[2]" aria-hidden="true" />
                  <span>Pending Review</span>
                  <Badge variant="secondary">
                    {pendingReviewCount}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="PENDING_REVISION"
                  className="gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <AlertCircle className="size-3.5 stroke-[2]" aria-hidden="true" />
                  <span>Needs Revision</span>
                  <Badge variant="secondary">
                    {pendingRevisionCount}
                  </Badge>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Directory Frame: Integrated Search/Filters Toolbar + Table + Pagination */}
          <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden shadow-xs">
            {/* Dynamic Toolbar: Swaps to selection mode controls when items are selected */}
            <ReviewSearchFiltersBar
              searchTerm={searchTerm}
              onSearchTermChange={(val) => {
                setSearchTerm(val);
                setSelectedIds([]);
                setCurrentPageIndex(0);
              }}
              authors={authors}
              selectedAuthorId={selectedAuthorId}
              onSelectAuthor={handleSelectAuthor}
              totalPendingAcrossAuthors={totalPendingAcrossAuthors}
              selectedDifficulty={selectedDifficulty}
              onDifficultyChange={(val) => {
                setSelectedDifficulty(val);
                setSelectedIds([]);
                setCurrentPageIndex(0);
              }}
              selectedType={selectedType}
              onTypeChange={(val) => {
                setSelectedType(val);
                setSelectedIds([]);
                setCurrentPageIndex(0);
              }}
              onResetFilters={resetFilters}
              hasActiveFilters={hasActiveFilters}
              selectedCount={selectedIds.length}
              onClearSelection={() => setSelectedIds([])}
              onBulkApprove={() => bulkApproveMutation.mutate(selectedIds)}
              onBulkDelete={() => bulkDeleteMutation.mutate(selectedIds)}
              isApprovePending={bulkApproveMutation.isPending}
              isDeletePending={bulkDeleteMutation.isPending}
              onReload={handleReload}
              isReloading={isQuestionsLoading}
            />

            {/* Datagrid Table */}
            <ReviewQuestionsTable
              questions={paginatedQuestions}
              isLoading={isQuestionsLoading || isAuthorsLoading}
              isError={isError}
              onSelectQuestion={handleSelectQuestion}
              selectedAuthor={selectedAuthor}
              onRefresh={refetchQuestions}
              selectedIds={selectedIds}
              onSelectedIdsChange={setSelectedIds}
              onResetFilters={resetFilters}
              hasActiveFilters={hasActiveFilters}
              pagination={
                questions.length > 0 && (
                  <DataTablePagination
                    currentPage={currentPageIndex + 1}
                    totalItems={questions.length}
                    totalPages={Math.max(
                      1,
                      Math.ceil(questions.length / itemsPerPage)
                    )}
                    hasNextPage={
                      (currentPageIndex + 1) * itemsPerPage < questions.length
                    }
                    hasPreviousPage={currentPageIndex > 0}
                    onNext={() => setCurrentPageIndex((p) => p + 1)}
                    onPrevious={() => setCurrentPageIndex((p) => Math.max(0, p - 1))}
                    onPageSelect={(p) => setCurrentPageIndex(p - 1)}
                    pageSize={itemsPerPage}
                    pageSizeOptions={[10, 20, 30, 40, 50]}
                    onPageSizeChange={(newSize) => {
                      setItemsPerPage(newSize);
                      setCurrentPageIndex(0);
                    }}
                    itemLabel="questions"
                    variant="table-footer"
                  />
                )
              }
            />
          </div>
        </div>
      ) : (
        /* Fast Review Workspace */
        <FastReviewWorkspace
          questions={questions}
          isLoading={isQuestionsLoading}
          initialQuestionId={selectedQuestionId}
          onBackToTable={handleBackToTable}
          onRefresh={refetchQuestions}
        />
      )}

      {/* Bulk Approve for Author Modal */}
      {selectedAuthor && (
        <ApproveAuthorQuestionsDialog
          isOpen={isApproveModalOpen}
          onOpenChange={setIsApproveModalOpen}
          author={selectedAuthor}
        />
      )}
    </div>
  );
}
