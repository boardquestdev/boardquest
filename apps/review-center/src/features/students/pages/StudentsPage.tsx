import { useState, useMemo } from "react";
import {
  Users,
  Plus,
  ArrowLeft,
  ChevronRight,
  FileSpreadsheet,
  FolderOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import {
  useCandidates,
  useDeleteCandidate,
  type Candidate,
} from "../api/useCandidates";
import BulkEnrollModal from "../components/BulkEnrollModal";
import { useActiveSchoolYear } from "@/context/SchoolYearContext";
import { SchoolYearsStatsSummary } from "../components/school-years";
import {
  StudentSearchBar,
  StudentsTable,
  StudentModals,
} from "../components/table";

const DEFAULT_KNOWN_YEARS = ["2026-2027", "2025-2026", "2024-2025"];

export function StudentsPage() {
  const { activeSchoolYear, currentSchoolYear } = useActiveSchoolYear();

  // Navigation State: null = School Years List, string = specific School Year view
  const [selectedSchoolYear, setSelectedSchoolYear] = useState<string | null>(
    null
  );

  // Filters within a School Year
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  // Query candidates
  const { data, isLoading } = useCandidates({
    search: selectedSchoolYear ? searchTerm : undefined,
    schoolYear: selectedSchoolYear || undefined,
    status: selectedStatus !== "ALL" ? selectedStatus : undefined,
  });

  const deleteCandidateMutation = useDeleteCandidate();

  const candidates = data?.candidates || [];
  const querySchoolYears = useMemo(
    () => data?.schoolYears || [],
    [data?.schoolYears]
  );
  const total = data?.total || 0;

  // Combine known and existing school years
  const allSchoolYearsList = useMemo(() => {
    return Array.from(
      new Set([...DEFAULT_KNOWN_YEARS, ...querySchoolYears])
    ).sort((a, b) => b.localeCompare(a));
  }, [querySchoolYears]);

  // Group stats per school year for overview cards
  const { data: allData } = useCandidates();
  const allCandidatesList = useMemo(
    () => allData?.candidates || [],
    [allData?.candidates]
  );

  const schoolYearStats = useMemo(() => {
    const statsMap: Record<
      string,
      { count: number; completedCount: number; sampleStudents: string[] }
    > = {};

    allSchoolYearsList.forEach((sy) => {
      statsMap[sy] = { count: 0, completedCount: 0, sampleStudents: [] };
    });

    allCandidatesList.forEach((c) => {
      const sy = c.schoolYear || "2026-2027";
      if (!statsMap[sy]) {
        statsMap[sy] = { count: 0, completedCount: 0, sampleStudents: [] };
      }
      statsMap[sy].count++;
      if (c.status === "COMPLETED") {
        statsMap[sy].completedCount++;
      }
      if (statsMap[sy].sampleStudents.length < 3) {
        statsMap[sy].sampleStudents.push(c.name);
      }
    });

    return statsMap;
  }, [allSchoolYearsList, allCandidatesList]);

  const totalCompleted = allCandidatesList.filter(
    (c) => c.status === "COMPLETED"
  ).length;

  // Modals state
  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(
    null
  );
  const [scoreCandidateId, setScoreCandidateId] = useState<string | null>(null);
  const [pdfPreviewData, setPdfPreviewData] = useState<{
    assessmentId: string;
    candidateId: string;
  } | null>(null);
  const [candidateToDelete, setCandidateToDelete] = useState<Candidate | null>(
    null
  );

  const handleOpenAddSingle = () => {
    setEditingCandidate(null);
    setIsSingleModalOpen(true);
  };

  const handleOpenEditSingle = (cand: Candidate) => {
    setEditingCandidate(cand);
    setIsSingleModalOpen(true);
  };

  const handleOpenBulk = () => {
    setIsBulkModalOpen(true);
  };

  const handleOpenDelete = (cand: Candidate) => {
    setCandidateToDelete(cand);
  };

  const handleConfirmDelete = () => {
    if (!candidateToDelete) return;
    deleteCandidateMutation.mutate(candidateToDelete.id, {
      onSuccess: () => {
        toast.success(
          `Removed ${candidateToDelete.name} from enrolled students.`
        );
        setCandidateToDelete(null);
      },
      onError: (err: any) => {
        toast.error(err.response?.data?.message || "Failed to remove student.");
      },
    });
  };

  const resetDrilldownFilters = () => {
    setSearchTerm("");
    setSelectedStatus("ALL");
  };

  const isFiltered = Boolean(searchTerm) || selectedStatus !== "ALL";

  return (
    <div className="w-full flex-1 flex flex-col space-y-6 font-sans pb-12 animate-in fade-in duration-200">
      {/* ── VIEW 1: SCHOOL YEARS DIRECTORY ── */}
      {!selectedSchoolYear ? (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
                <Users className="size-6 text-primary shrink-0" />
                <span>Enrolled Students</span>
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Select a school year below to view enrolled students.
              </p>
            </div>

            <Button
              onClick={() => {
                setSelectedSchoolYear("2026-2027");
                handleOpenAddSingle();
              }}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs px-4 h-9 rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Plus size={15} />
              <span>Add Student</span>
            </Button>
          </div>

          <SchoolYearsStatsSummary
            totalStudents={allCandidatesList.length}
            totalSchoolYears={allSchoolYearsList.length}
            totalCompleted={totalCompleted}
          />

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <FolderOpen size={16} className="text-primary" />
              <span>School Year Directory</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {allSchoolYearsList.map((sy) => {
                const stats = schoolYearStats[sy] || {
                  count: 0,
                  completedCount: 0,
                  sampleStudents: [],
                };
                const isCurrent =
                  sy === currentSchoolYear ||
                  (!currentSchoolYear && sy === activeSchoolYear);

                return (
                  <Card
                    key={sy}
                    onClick={() => setSelectedSchoolYear(sy)}
                    className="rounded-2xl border-border bg-card shadow-2xs hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <CardContent className="p-5 space-y-3.5">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-black text-foreground group-hover:text-primary transition-colors">
                              S.Y. {sy}
                            </span>
                            {isCurrent && (
                              <span className="text-[9.5px] font-extrabold bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-md">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {stats.count === 0
                              ? "No students added yet"
                              : `${stats.count} enrolled student${stats.count === 1 ? "" : "s"}`}
                          </p>
                        </div>

                        <div className="p-2.5 rounded-xl bg-muted/60 text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                          <ChevronRight className="size-4" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* ── VIEW 2: DRILL-DOWN STUDENTS LIST ── */
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSchoolYear(null);
                    resetDrilldownFilters();
                  }}
                  className="p-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all shadow-xs cursor-pointer mr-0.5"
                  title="Back to School Years"
                >
                  <ArrowLeft className="size-4" />
                </button>

                <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
                  <span>School Year {selectedSchoolYear}</span>
                  <span className="text-xs font-bold text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full border border-border">
                    {total} {total === 1 ? "Student" : "Students"}
                  </span>
                </h1>
              </div>
              <p className="text-xs text-muted-foreground">
                Showing all MedTech review students enrolled for S.Y.{" "}
                {selectedSchoolYear}.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
              <Button
                variant="outline"
                onClick={handleOpenBulk}
                className="h-9 px-3.5 text-xs font-bold rounded-xl border-border hover:bg-accent flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet size={14} className="text-primary" />
                <span>Bulk Add Students</span>
              </Button>

              <Button
                onClick={handleOpenAddSingle}
                className="h-9 px-4 text-xs font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={14} />
                <span>Add Student</span>
              </Button>
            </div>
          </div>

          <StudentSearchBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            onReset={resetDrilldownFilters}
            isFiltered={isFiltered}
          />

          <StudentsTable
            candidates={candidates}
            isLoading={isLoading}
            isFiltered={isFiltered}
            schoolYear={selectedSchoolYear}
            onAddStudentClick={handleOpenAddSingle}
            onBulkAddClick={handleOpenBulk}
            onViewScores={(id) => setScoreCandidateId(id)}
            onEdit={handleOpenEditSingle}
            onDelete={handleOpenDelete}
          />
        </div>
      )}

      {/* ── Candidate Modals ── */}
      <StudentModals
        isSingleModalOpen={isSingleModalOpen}
        onCloseSingleModal={() => setIsSingleModalOpen(false)}
        editingCandidate={editingCandidate}
        schoolYear={selectedSchoolYear || "2026-2027"}
        existingSchoolYears={allSchoolYearsList}
        scoreCandidateId={scoreCandidateId}
        onCloseScoreDrawer={() => setScoreCandidateId(null)}
        pdfPreviewData={pdfPreviewData}
        onClosePdfPreview={() => setPdfPreviewData(null)}
        onPreviewPdf={(assessmentId, candidateId) =>
          setPdfPreviewData({ assessmentId, candidateId })
        }
        candidateToDelete={candidateToDelete}
        onCloseDeleteDialog={() => setCandidateToDelete(null)}
        onConfirmDelete={handleConfirmDelete}
        isDeleteLoading={deleteCandidateMutation.isPending}
      />

      {/* ── Bulk Add Modal ── */}
      <BulkEnrollModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        schoolYear={selectedSchoolYear || "2026-2027"}
      />
    </div>
  );
}

export default StudentsPage;
