import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import { DataTablePagination } from "@/components/custom/pagination";
import {
  useQuestionListActions,
  type QuestionFilters,
} from "@/features/question-bank";
import type { Question } from "@/types/question";
import { openEditQuestion } from "@/store/QuestionBankStore";
import BulkParaphraseDialog from "@/features/question-bank/components/dialog/BulkParaphraseDialog";
import AddQuestionsDialog from "@/features/question-bank/components/dialog/add-questions-dialog/AddQuestionsDialog";
import ViewQuestionSheet from "@/features/question-bank/components/ViewQuestionSheet";
import {
  SubjectQuestionsTable,
  SubjectQuestionsSearchFiltersBar,
} from "../subject-questions-table";

interface SubjectQuestionsTabProps {
  categoryId: string;
  categoryName: string;
  totalQuestions: number;
  canManage?: boolean;
}

export default function SubjectQuestionsTab({
  categoryId,
  categoryName,
  totalQuestions,
  canManage = true,
}: SubjectQuestionsTabProps) {
  const navigate = useNavigate();
  const { auth } = useAuth();

  const currentUserId = (auth as any)?.data?.user?.id;
  const currentUserRole = (auth as any)?.data?.user?.role;

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("ALL");
  const [selectedType, setSelectedType] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const filters: QuestionFilters = useMemo(() => {
    return {
      category: categoryId,
      search: searchTerm.trim() ? searchTerm.trim() : undefined,
      difficulty: selectedDifficulty !== "ALL" ? selectedDifficulty : undefined,
      type: selectedType !== "ALL" ? selectedType : undefined,
      status: selectedStatus !== "ALL" ? selectedStatus : undefined,
    };
  }, [
    categoryId,
    searchTerm,
    selectedDifficulty,
    selectedType,
    selectedStatus,
  ]);

  const {
    questions,
    hasNextPage,
    total,
    loading: isQuestionsLoading,
    error,
    fetchQuestions,
    currentPageIndex,
    itemsPerPage,
    rowSelection,
    selectedQuestions,
    canManageBulk,
    bulkApproveMutation,
    bulkDeleteMutation,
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
  } = useQuestionListActions(filters);

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedDifficulty("ALL");
    setSelectedType("ALL");
    setSelectedStatus("ALL");
    setRowSelection({});
  };

  const selectedQuestionIds = useMemo(
    () => Object.keys(rowSelection).filter((id) => rowSelection[id]),
    [rowSelection]
  );

  const handleSelectAll = (checked: boolean) => {
    if (!checked) {
      setRowSelection({});
    } else {
      const allSelected: Record<string, boolean> = {};
      questions.forEach((q) => {
        allSelected[q.id] = true;
      });
      setRowSelection(allSelected);
    }
  };

  const handleSelectQuestion = (id: string, checked: boolean) => {
    setRowSelection((prev) => ({
      ...prev,
      [id]: checked,
    }));
  };

  const handleParaphraseSingle = (question: Question) => {
    setRowSelection({ [question.id]: true });
    setIsParaphraseOpen(true);
  };

  return (
    <div className="flex flex-col gap-4 w-full font-sans">
      {/* Directory Frame: Integrated Search/Filters Toolbar + Table + Pagination */}
      <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
        {/* Dynamic Toolbar: Swaps to bulk actions when items are selected */}
        <SubjectQuestionsSearchFiltersBar
          categoryId={categoryId}
          categoryName={categoryName}
          totalQuestions={totalQuestions}
          searchTerm={searchTerm}
          onSearchChange={(val) => {
            setSearchTerm(val);
            setRowSelection({});
          }}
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
          selectedStatus={selectedStatus}
          onStatusChange={(val) => {
            setSelectedStatus(val);
            setRowSelection({});
          }}
          onResetFilters={handleResetFilters}
          selectedCount={selectedQuestionIds.length}
          onClearSelection={() => setRowSelection({})}
          onBulkApprove={handleBulkApprove}
          onBulkDelete={handleBulkDelete}
          onBulkParaphrase={handleOpenParaphrase}
          canManage={canManage}
          canManageBulk={canManageBulk}
          isApprovePending={bulkApproveMutation.isPending}
          isDeletePending={bulkDeleteMutation.isPending}
          onAddQuestion={() => setIsCreateModalOpen(true)}
        />

        {/* Datagrid Table */}
        <SubjectQuestionsTable
          questions={questions}
          isLoading={isQuestionsLoading}
          isError={!!error}
          onRetry={() => fetchQuestions()}
          selectedQuestionIds={selectedQuestionIds}
          onSelectAll={handleSelectAll}
          onSelectQuestion={handleSelectQuestion}
          onViewQuestion={handleView}
          onEditQuestion={(id) => {
            const q = questions.find((item: any) => item.id === id);
            if (q) openEditQuestion(q);
          }}
          onDeleteQuestion={handleDelete}
          onParaphraseQuestion={handleParaphraseSingle}
          canManage={canManage}
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
          onResetFilters={handleResetFilters}
          onAddQuestion={() => setIsCreateModalOpen(true)}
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

      {/* Slide-over Question Detail Sheet Drawer */}
      <ViewQuestionSheet
        questionId={viewingQuestionId}
        open={Boolean(viewingQuestionId)}
        onClose={handleCloseView}
      />

      {/* Add Questions Queue & Iterative Authoring Dialog */}
      <AddQuestionsDialog
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        defaultCategoryId={categoryId}
        defaultCategoryName={categoryName}
        onSuccess={() => {
          fetchQuestions();
        }}
      />
    </div>
  );
}
