import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import useRoleFlags from "@/hooks/useRoleFlags";
import { DataTablePagination } from "@/components/custom/pagination";
import { useConfirm } from "@/components/modal";
import {
  useCategories,
  useSubjectsTotalCount,
  useDeleteCategory,
  type Category,
} from "../api/useCategories";
import {
  SubjectHeader,
  SubjectDirectoryKpis,
  SubjectSearchFiltersBar,
  BulkDeleteSubjectsDialog,
  CreateCategoryDialog,
  EditCategoryDialog,
  CategoryCardGrid,
} from "../components/categories";
import { SubjectTable } from "../components/subject-table";

export default function SubjectManagement() {
  const navigate = useNavigate();
  const { isStaff: canManage } = useRoleFlags();
  const { confirm } = useConfirm();
  const deleteCategoryMutation = useDeleteCategory();

  // Filters & Search State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Row Selection State for Bulk Actions
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  // Dialog States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Queries
  const {
    data: categories = [],
    isLoading,
    isError,
    refetch,
  } = useCategories({
    search: searchTerm,
  });

  const { data: totalSubjectsCount = 0 } = useSubjectsTotalCount();
  const [isReloading, setIsReloading] = useState(false);

  const handleReload = async () => {
    setIsReloading(true);
    try {
      await refetch();
    } finally {
      setIsReloading(false);
    }
  };

  // Client-side Filtering
  const filteredSubjects = useMemo(() => {
    let result = categories;

    if (selectedFilter === "WITH_MODULES") {
      result = result.filter(
        (s) =>
          (typeof s.modulesCount === "number" && s.modulesCount > 0) ||
          (Array.isArray(s.modules) && s.modules.length > 0)
      );
    } else if (selectedFilter === "NO_MODULES") {
      result = result.filter(
        (s) =>
          (!s.modulesCount || s.modulesCount === 0) &&
          (!s.modules || s.modules.length === 0)
      );
    } else if (selectedFilter === "WITH_QUESTIONS") {
      result = result.filter(
        (s) =>
          (typeof s.questionCount === "number" && s.questionCount > 0) ||
          (Array.isArray(s.questions) && s.questions.length > 0)
      );
    }

    return result;
  }, [categories, selectedFilter]);

  // Pagination calculations
  const totalItems = filteredSubjects.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const hasNextPage = currentPage < totalPages;
  const startIndex = (currentPage - 1) * pageSize;

  const paginatedSubjects = useMemo(() => {
    return filteredSubjects.slice(startIndex, startIndex + pageSize);
  }, [filteredSubjects, startIndex, pageSize]);

  // Handlers
  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
    setSelectedSubjectIds([]);
  };

  const handleNext = () => {
    if (hasNextPage) setCurrentPage((p) => p + 1);
  };

  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const handlePageSelect = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
    setSelectedSubjectIds([]);
  };

  const handleFilterChange = (filter: string) => {
    setSelectedFilter(filter);
    setCurrentPage(1);
    setSelectedSubjectIds([]);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedFilter("ALL");
    setCurrentPage(1);
    setSelectedSubjectIds([]);
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      const pageIds = paginatedSubjects
        .map((s) => s.id || s._id)
        .filter(Boolean) as string[];
      setSelectedSubjectIds(pageIds);
    } else {
      setSelectedSubjectIds([]);
    }
  };

  const handleSelectSubject = (subjectId: string, selected: boolean) => {
    setSelectedSubjectIds((prev) =>
      selected ? [...prev, subjectId] : prev.filter((id) => id !== subjectId)
    );
  };

  const   handleViewDetails = (subject: Category) => {
    const targetId = subject.id || subject._id;
    if (targetId) {
      navigate(`/subject-management/${targetId}`);
    }
  };

  const handleViewTopics = (subject: Category) => {
    const targetId = subject.id || subject._id;
    if (targetId) {
      navigate(`/subject-management/${targetId}/topics`);
    }
  };

  const handleDeleteSubject = async (subject: Category) => {
    const targetId = subject.id || subject._id;
    if (!targetId) return;

    const confirmed = await confirm({
      title: "Delete Subject Category",
      description: (
        <>
          Are you sure you want to delete{" "}
          <strong className="text-foreground">{subject.name}</strong>? This action
          cannot be undone.
        </>
      ),
      variant: "destructive",
      confirmText: "Delete Subject",
    });

    if (!confirmed) return;

    try {
      await deleteCategoryMutation.mutateAsync(targetId);
      setSelectedSubjectIds((prev) => prev.filter((id) => id !== targetId));
    } catch {
      // Handled by toast in mutation
    }
  };

  // Selected subjects for bulk action dialog
  const selectedSubjectsList = useMemo(() => {
    return categories.filter((s) =>
      selectedSubjectIds.includes(s.id || s._id || "")
    );
  }, [categories, selectedSubjectIds]);

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full min-h-full font-sans bg-background text-foreground">
      {/* Page Header */}
      <SubjectHeader
        canManage={canManage}
        onAddSubjectClick={() => setIsAddModalOpen(true)}
        totalSubjects={totalSubjectsCount > 0 ? totalSubjectsCount : categories.length}
        onReload={handleReload}
        isReloading={isReloading}
      />

      {/* KPI Directory Overview Cards */}
      <SubjectDirectoryKpis
        subjects={categories}
        totalSubjects={totalSubjectsCount > 0 ? totalSubjectsCount : categories.length}
        isLoading={isLoading}
      />

      {/* Directory Management Surface */}
      <div className="flex flex-col gap-3">
        {/* Directory Frame: Search/Filters Toolbar + DataGrid + Pagination */}
        <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
          {/* Dynamic Toolbar: Swaps to bulk controls when items are selected */}
          <SubjectSearchFiltersBar
            searchTerm={searchTerm}
            onSearchChange={handleSearchChange}
            selectedFilter={selectedFilter}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            selectedCount={selectedSubjectIds.length}
            onClearSelection={() => setSelectedSubjectIds([])}
            onBulkDelete={() => setIsBulkDeleteOpen(true)}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            canManage={canManage}
          />

          {/* Data Presentation Area */}
          {viewMode === "grid" ? (
            <div className="p-4 flex flex-col gap-4">
              <CategoryCardGrid
                categories={paginatedSubjects}
                isLoading={isLoading}
                canManage={canManage}
                onEdit={setEditingCategory}
              />
              {!isLoading && totalItems > 0 && (
                <DataTablePagination
                  currentPage={currentPage}
                  hasNextPage={hasNextPage}
                  hasPreviousPage={currentPage > 1}
                  onNext={handleNext}
                  onPrevious={handlePrevious}
                  onPageSelect={handlePageSelect}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  pageSize={pageSize}
                  pageSizeOptions={[6, 12, 24, 48]}
                  onPageSizeChange={handlePageSizeChange}
                  itemLabel="subjects"
                  variant="standalone"
                />
              )}
            </div>
          ) : (
            <SubjectTable
              subjects={paginatedSubjects}
              isLoading={isLoading}
              isError={isError}
              onRetry={refetch}
              canManage={canManage}
              selectedSubjectIds={selectedSubjectIds}
              onSelectAll={handleSelectAll}
              onSelectSubject={handleSelectSubject}
              onEdit={setEditingCategory}
              onDelete={handleDeleteSubject}
              onViewDetails={handleViewDetails}
              onViewTopics={handleViewTopics}
              onResetFilters={handleResetFilters}
              onAddSubject={() => setIsAddModalOpen(true)}
              pagination={
                (totalItems > 0 || isLoading) && (
                  <DataTablePagination
                    currentPage={currentPage}
                    hasNextPage={hasNextPage}
                    hasPreviousPage={currentPage > 1}
                    onNext={handleNext}
                    onPrevious={handlePrevious}
                    onPageSelect={handlePageSelect}
                    totalPages={totalPages}
                    totalItems={totalItems}
                    pageSize={pageSize}
                    pageSizeOptions={[10, 20, 30, 50]}
                    onPageSizeChange={handlePageSizeChange}
                    itemLabel="subjects"
                    isLoading={isLoading}
                    variant="table-footer"
                  />
                )
              }
            />
          )}
        </div>
      </div>

      {/* Bulk Delete Confirmation Dialog */}
      <BulkDeleteSubjectsDialog
        selectedSubjects={selectedSubjectsList}
        open={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onSuccess={() => setSelectedSubjectIds([])}
      />

      {/* Create Subject Modal */}
      {canManage && (
        <CreateCategoryDialog
          open={isAddModalOpen}
          onOpenChange={setIsAddModalOpen}
        />
      )}

      {/* Edit Subject Modal */}
      {canManage && (
        <EditCategoryDialog
          category={editingCategory}
          onClose={() => setEditingCategory(null)}
        />
      )}
    </div>
  );
}
