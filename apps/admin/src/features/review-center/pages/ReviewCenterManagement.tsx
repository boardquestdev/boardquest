import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ReviewCenterRepresentative } from "../types/types";
import { useReviewCenterDirectory } from "../api/useReviewCenterDirectory";
import {
  ReviewCenterHeader,
  ReviewCenterFilters,
  ReviewCenterGrid,
  ReviewCenterTable,
  ReviewCenterOverviewSheet,
} from "../components";
import DataTablePagination from "@/components/custom/pagination/DataTablePagination";

export default function ReviewCenterManagement() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [sheetReviewCenter, setSheetReviewCenter] =
    useState<ReviewCenterRepresentative | null>(null);

  const {
    searchTerm,
    handleSearchChange,
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    handlePageSizeChange,
    hasNextPage,
    handleNextPage,
    handlePreviousPage,
    handlePageSelect,
    paginatedReviewCenters,
    isCentersLoading,
    resetFilters,
    hasActiveFilters,
  } = useReviewCenterDirectory();

  const handleOpenView = (item: ReviewCenterRepresentative) => {
    navigate(`/review-center/${item.id}`);
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 w-full min-h-full font-sans bg-background text-foreground pb-12">
      {/* Header */}
      <ReviewCenterHeader
        totalCount={totalItems}
      />

      {/* Directory Frame: Integrated Search/Filters Toolbar + Table/Grid + Pagination */}
      <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
        {/* Integrated Toolbar */}
        <ReviewCenterFilters
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={resetFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Content: List (Table) vs Grid View */}
        {viewMode === "list" ? (
          <ReviewCenterTable
            items={paginatedReviewCenters}
            isLoading={isCentersLoading}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            onView={handleOpenView}
            onViewDetails={(item) => setSheetReviewCenter(item)}
            pagination={
              !isCentersLoading && totalItems > 0 ? (
                <DataTablePagination
                  currentPage={currentPage}
                  hasNextPage={hasNextPage}
                  hasPreviousPage={currentPage > 1}
                  onNext={handleNextPage}
                  onPrevious={handlePreviousPage}
                  onPageSelect={handlePageSelect}
                  totalPages={totalPages}
                  totalItems={totalItems}
                  pageSize={pageSize}
                  pageSizeOptions={[6, 8, 10, 20, 50]}
                  onPageSizeChange={handlePageSizeChange}
                  itemLabel="review centers"
                  variant="table-footer"
                />
              ) : null
            }
          />
        ) : (
          <>
            <div className="p-4 md:p-6 bg-muted/10">
              <ReviewCenterGrid
                items={paginatedReviewCenters}
                isLoading={isCentersLoading}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                onView={handleOpenView}
                onViewDetails={(item) => setSheetReviewCenter(item)}
              />
            </div>

            {/* Pinned Frame Pagination for Grid View */}
            {!isCentersLoading && totalItems > 0 && (
              <DataTablePagination
                currentPage={currentPage}
                hasNextPage={hasNextPage}
                hasPreviousPage={currentPage > 1}
                onNext={handleNextPage}
                onPrevious={handlePreviousPage}
                onPageSelect={handlePageSelect}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={pageSize}
                pageSizeOptions={[6, 8, 10, 20, 50]}
                onPageSizeChange={handlePageSizeChange}
                itemLabel="review centers"
                variant="table-footer"
              />
            )}
          </>
        )}
      </div>

      {/* Review Center Overview Slide-Over Sheet */}
      <ReviewCenterOverviewSheet
        open={Boolean(sheetReviewCenter)}
        onOpenChange={(open) => !open && setSheetReviewCenter(null)}
        reviewCenter={sheetReviewCenter}
        studentsCount={sheetReviewCenter?.studentsCount || 0}
        schedulesCount={0}
        formatDate={(dateString?: string) => {
          if (!dateString) return "N/A";
          try {
            return new Date(dateString).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });
          } catch {
            return "Invalid date";
          }
        }}
        onNavigateStudentsTab={() => {
          if (sheetReviewCenter) {
            navigate(`/review-center/${sheetReviewCenter.id}?tab=students`);
            setSheetReviewCenter(null);
          }
        }}
        onNavigateSchedulesTab={() => {
          if (sheetReviewCenter) {
            navigate(`/review-center/${sheetReviewCenter.id}?tab=schedules`);
            setSheetReviewCenter(null);
          }
        }}
      />
    </div>
  );
}

