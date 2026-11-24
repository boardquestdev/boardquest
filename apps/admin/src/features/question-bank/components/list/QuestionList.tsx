import { useMemo } from "react";
import useAuth from "@/hooks/useAuth";
import { useQueryClient, useIsFetching } from "@tanstack/react-query";
import { showFeedback } from "@/components/modal";
import { useQuestionBankFilterStore } from "@/store/QuestionBankStore";
import { useTopics } from "@/features/subjects";
import { type QuestionFilters } from "@/features/question-bank";
import { useQuestionListActions } from "@/features/question-bank";
import { DataTablePagination } from "@/components/custom/pagination";
import BulkParaphraseDialog from "../dialog/BulkParaphraseDialog";
import ViewQuestionSheet from "../ViewQuestionSheet";
import QuestionTable from "./QuestionTable";
import QuestionBankSearchFiltersBar from "./QuestionBankSearchFiltersBar";
import type { Question } from "@/types/question";

interface QuestionListProps {
  filters?: QuestionFilters;
  isBankView?: boolean;
  overrideQuestions?: any[];
  isLoadingOverride?: boolean;
  categories?: any[];
  totalQuestionsCount?: number;
  getQuestionCount?: (cat: any) => number;
}

export default function QuestionList({
  filters,
  isBankView,
  overrideQuestions,
  isLoadingOverride,
  categories = [],
  totalQuestionsCount,
  getQuestionCount,
}: QuestionListProps) {
  const { auth } = useAuth();
  const currentUserId = (auth as any)?.data?.user?.id;
  const currentUserRole = (auth as any)?.data?.user?.role;

  const queryClient = useQueryClient();
  const isFetchingQuestions = useIsFetching({ queryKey: ["questions"] }) > 0;

  const {
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedTopic,
    setSelectedTopic,
    selectedDifficulty,
    setSelectedDifficulty,
    selectedType,
    setSelectedType,
    selectedCaseStudy,
    setSelectedCaseStudy,
  } = useQuestionBankFilterStore();

  const { data: rawTopics = [] } = useTopics(selectedCategory);

  const topics = useMemo(() => {
    const seen = new Set<string>();
    const list: { id: string; name: string }[] = [];
    for (const t of rawTopics) {
      const name = (t.name || "").trim();
      if (!name) continue;
      const lower = name.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        list.push({ id: t.id || name, name });
      }
    }
    return list;
  }, [rawTopics]);

  const {
    questions: hookQuestions,
    hasNextPage,
    total,
    loading: hookLoading,
    error,
    fetchQuestions,
    currentPageIndex,
    itemsPerPage,
    rowSelection,
    selectedQuestions,
    canManageBulk,
    bulkApproveMutation,
    bulkDeleteMutation,
    bulkSubmitDraftMutation,
    handleBulkSubmitDraft,
    viewingQuestionId,
    handleView,
    handleCloseView,
    handleDelete,
    handleItemsPerPageChange,
    handleBulkApprove,
    handleBulkDelete,
    handleNext,
    handlePrevious,
    handlePageSelect,
    setRowSelection,
    isParaphraseOpen,
    setIsParaphraseOpen,
    handleOpenParaphrase,
    handleParaphraseSuccess,
    handleSubmitForReview,
  } = useQuestionListActions(filters);

  const questions = overrideQuestions ?? hookQuestions;
  const loading = isLoadingOverride ?? hookLoading;
  const isBank = isBankView || filters?.status === "APPROVED";

  const selectedQuestionsCount = Object.keys(rowSelection).filter(
    (id) => rowSelection[id]
  ).length;

  const allSelectedAreDrafts =
    selectedQuestions.length > 0 &&
    selectedQuestions.every(
      (q) => q.status === "DRAFT" || (q.status as any) === "DRAFT"
    );

  const handleResetAllFilters = () => {
    setSearch("");
    setSelectedCategory("ALL");
    setSelectedTopic("");
    setSelectedDifficulty("");
    setSelectedType("");
    setSelectedCaseStudy?.("ALL");
    setRowSelection({});
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    (selectedCategory !== "" && selectedCategory !== "ALL") ||
    (selectedTopic !== "" && selectedTopic !== "ALL") ||
    (selectedDifficulty !== "" && selectedDifficulty !== "ALL") ||
    (selectedType !== "" && selectedType !== "ALL") ||
    (selectedCaseStudy !== undefined && selectedCaseStudy !== "ALL");

  const handleReload = async () => {
    await queryClient.invalidateQueries({ queryKey: ["questions"] });
    showFeedback.success("Question bank data reloaded!");
  };

  const handleOpenParaphraseSingle = (question: Question) => {
    setRowSelection({ [question.id]: true });
    setIsParaphraseOpen(true);
  };

  return (
    <div className="w-full font-sans">
      {/* Directory Frame: Integrated Search/Filters Toolbar + Table + Pagination */}
      <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
        {/* Dynamic Toolbar: Swaps to selection mode controls when items are selected */}
        <QuestionBankSearchFiltersBar
          searchTerm={search}
          onSearchChange={(val) => {
            setSearch(val);
            setRowSelection({});
          }}
          selectedCategory={selectedCategory}
          onCategoryChange={(val) => {
            setSelectedCategory(val);
            setRowSelection({});
          }}
          categories={categories}
          totalQuestionsCount={totalQuestionsCount}
          getQuestionCount={getQuestionCount}
          selectedTopic={selectedTopic}
          onTopicChange={(val) => {
            setSelectedTopic(val);
            setRowSelection({});
          }}
          topics={topics}
          selectedDifficulty={selectedDifficulty}
          onDifficultyChange={(val) => {
            setSelectedDifficulty(val);
            setRowSelection({});
          }}
          selectedType={selectedType}
          onTypeChange={(val) => {
            setSelectedType(val);
            setRowSelection({});
          }}
          onResetFilters={handleResetAllFilters}
          selectedCount={selectedQuestionsCount}
          onClearSelection={() => setRowSelection({})}
          onBulkApprove={handleBulkApprove}
          onBulkSubmitForReview={
            allSelectedAreDrafts ? handleBulkSubmitDraft : undefined
          }
          onBulkDelete={handleBulkDelete}
          onBulkParaphrase={handleOpenParaphrase}
          canManageBulk={canManageBulk}
          isApprovePending={bulkApproveMutation.isPending}
          isSubmitPending={bulkSubmitDraftMutation.isPending}
          isDeletePending={bulkDeleteMutation.isPending}
          isBankView={isBank}
          onReload={handleReload}
          isReloading={isFetchingQuestions}
        />

        {/* Datagrid Table */}
        <QuestionTable
          questions={questions}
          isLoading={loading}
          isError={!!error}
          onRetry={() => fetchQuestions()}
          onView={handleView}
          onDelete={handleDelete}
          onParaphrase={handleOpenParaphraseSingle}
          onSubmitForReview={handleSubmitForReview}
          rowSelection={rowSelection}
          onRowSelectionChange={setRowSelection}
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
          onResetFilters={handleResetAllFilters}
          hasActiveFilters={hasActiveFilters}
          showSubjectBadge={!selectedCategory || selectedCategory === "ALL"}
          pagination={
            (total !== undefined ? total > 0 : questions.length > 0) && (
              <DataTablePagination
                currentPage={currentPageIndex + 1}
                totalItems={total}
                totalPages={
                  total !== undefined
                    ? Math.max(1, Math.ceil(total / itemsPerPage))
                    : undefined
                }
                hasNextPage={!!hasNextPage}
                hasPreviousPage={currentPageIndex > 0}
                onNext={handleNext}
                onPrevious={handlePrevious}
                onPageSelect={handlePageSelect}
                pageSize={itemsPerPage}
                pageSizeOptions={[10, 20, 30, 40, 50]}
                onPageSizeChange={handleItemsPerPageChange}
                itemLabel="questions"
                variant="table-footer"
              />
            )
          }
        />
      </div>

      {/* Bulk Paraphrase Dialog */}
      <BulkParaphraseDialog
        open={isParaphraseOpen}
        onOpenChange={setIsParaphraseOpen}
        selectedQuestions={selectedQuestions}
        onSuccess={handleParaphraseSuccess}
      />

      {/* View Question Detail Sheet Drawer */}
      <ViewQuestionSheet
        questionId={viewingQuestionId}
        open={!!viewingQuestionId}
        onClose={handleCloseView}
        onOpenChange={(open: boolean) => !open && handleCloseView()}
      />
    </div>
  );
}
