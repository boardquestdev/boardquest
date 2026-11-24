import { useState, useMemo } from "react";
import {
  useReviewCenterCandidates,
  type ReviewCenterCandidateItem,
} from "../../api/useReviewCenter";
import ReviewCenterCandidateScoreModal from "./ReviewCenterCandidateScoreModal";
import { DataTablePagination } from "@/components/custom/pagination";
import {
  type ReviewCenterStudentsTabProps,
  ReviewCenterStudentsFilterToolbar,
  ReviewCenterStudentsTable,
} from "./students-tab";

export type { ReviewCenterStudentsTabProps };

export default function ReviewCenterStudentsTab({
  reviewCenter,
}: ReviewCenterStudentsTabProps) {
  const [selectedCandidateForScores, setSelectedCandidateForScores] =
    useState<ReviewCenterCandidateItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSchoolYear, setSelectedSchoolYear] = useState<string>("ALL");
  const [selectedGameStatus, setSelectedGameStatus] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const { data, isLoading, isError, refetch } = useReviewCenterCandidates(
    reviewCenter?.id,
    {
      search: searchTerm,
      schoolYear: selectedSchoolYear !== "ALL" ? selectedSchoolYear : undefined,
    }
  );

  const schoolYears = data?.schoolYears || [];

  // Filter candidates by game status if selected
  const filteredCandidates = useMemo(() => {
    const list = data?.candidates || [];
    return list.filter((c) => {
      if (selectedGameStatus === "REGISTERED") {
        return Boolean(c.studentId || c.studentDetails);
      }
      if (selectedGameStatus === "UNREGISTERED") {
        return !c.studentId && !c.studentDetails;
      }
      return true;
    });
  }, [data?.candidates, selectedGameStatus]);

  const [pageSize, setPageSize] = useState(ITEMS_PER_PAGE);
  const total = filteredCandidates.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasNextPage = currentPage < totalPages;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedCandidates = filteredCandidates.slice(
    startIndex,
    startIndex + pageSize
  );

  const handleNext = () => {
    if (hasNextPage) setCurrentPage((p) => p + 1);
  };

  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const handlePageSelect = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedSchoolYear("ALL");
    setSelectedGameStatus("ALL");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    selectedSchoolYear !== "ALL" ||
    selectedGameStatus !== "ALL";

  return (
    <div className="space-y-4 font-sans">
      {/* ── Directory Frame: Integrated Search/Filters Toolbar + TanStack DataGrid + Pagination ── */}
      <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
        <ReviewCenterStudentsFilterToolbar
          searchTerm={searchTerm}
          onSearchTermChange={(term) => {
            setSearchTerm(term);
            setCurrentPage(1);
          }}
          selectedSchoolYear={selectedSchoolYear}
          onSchoolYearChange={(sy) => {
            setSelectedSchoolYear(sy);
            setCurrentPage(1);
          }}
          schoolYears={schoolYears}
          selectedGameStatus={selectedGameStatus}
          onGameStatusChange={(status) => {
            setSelectedGameStatus(status);
            setCurrentPage(1);
          }}
          onResetFilters={resetFilters}
          hasActiveFilters={hasActiveFilters}
        />

        <ReviewCenterStudentsTable
          candidates={paginatedCandidates}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          searchTerm={searchTerm}
          companyName={reviewCenter?.companyName}
          onSelectCandidateForScores={setSelectedCandidateForScores}
          onResetFilters={resetFilters}
          pagination={
            !isLoading &&
            total > 0 && (
              <DataTablePagination
                currentPage={currentPage}
                hasNextPage={hasNextPage}
                hasPreviousPage={currentPage > 1}
                onNext={handleNext}
                onPrevious={handlePrevious}
                onPageSelect={handlePageSelect}
                totalPages={totalPages}
                totalItems={total}
                pageSize={pageSize}
                pageSizeOptions={[10, 20, 30, 50]}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setCurrentPage(1);
                }}
                itemLabel="candidates"
                variant="table-footer"
              />
            )
          }
        />
      </div>

      {/* ── Candidate Score Transcript Modal ── */}
      <ReviewCenterCandidateScoreModal
        open={Boolean(selectedCandidateForScores)}
        onOpenChange={(open) => {
          if (!open) setSelectedCandidateForScores(null);
        }}
        candidateId={selectedCandidateForScores?.id ?? null}
        candidateName={selectedCandidateForScores?.name}
        candidateSchoolId={selectedCandidateForScores?.schoolId}
        reviewCenterId={reviewCenter?.id}
      />
    </div>
  );
}
