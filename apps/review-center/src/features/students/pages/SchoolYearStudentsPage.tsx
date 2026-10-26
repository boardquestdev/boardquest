import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Users, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  useCandidates,
  useDeleteCandidate,
  type Candidate,
} from "../api/useCandidates";
import { useActiveSchoolYear } from "@/context/SchoolYearContext";
import {
  StudentSearchBar,
  StudentsTable,
  StudentModals,
} from "../components/table";

export function SchoolYearStudentsPage() {
  const navigate = useNavigate();
  const { activeSchoolYear } = useActiveSchoolYear();
  const { schoolYear: routeSchoolYear } = useParams<{ schoolYear: string }>();
  const schoolYear = routeSchoolYear || activeSchoolYear || "2026-2027";

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  const { data, isLoading } = useCandidates({
    search: searchTerm,
    schoolYear,
    status: selectedStatus !== "ALL" ? selectedStatus : undefined,
  });

  const deleteCandidateMutation = useDeleteCandidate();
  const candidates = data?.candidates || [];
  const total = data?.total || 0;

  // Modals state
  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(
    null
  );
  const [candidateToDelete, setCandidateToDelete] = useState<Candidate | null>(
    null
  );
  const [scoreCandidateId, setScoreCandidateId] = useState<string | null>(null);
  const [pdfPreviewData, setPdfPreviewData] = useState<{
    assessmentId: string;
    candidateId: string;
  } | null>(null);

  const handleOpenEditSingle = (cand: Candidate) => {
    setEditingCandidate(cand);
    setIsSingleModalOpen(true);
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

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedStatus("ALL");
  };

  const isFiltered = Boolean(searchTerm) || selectedStatus !== "ALL";

  return (
    <div className="w-full flex-1 flex flex-col space-y-5 font-sans pb-12 animate-in fade-in duration-200">
      {/* ── 1. Top Navigation & Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <Users className="size-5" />
          </div>
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-foreground tracking-tight">
                Enrolled Students
              </h1>
              <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
                SY {schoolYear}
              </span>
              <span className="text-xs font-bold text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full border border-border">
                {total} {total === 1 ? "Student" : "Students"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Showing all MedTech review students enrolled for School Year{" "}
              {schoolYear}.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <Button
            asChild
            className="h-9 px-4 text-xs font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Link to={`/candidates/${encodeURIComponent(schoolYear)}/add`}>
              <Plus size={14} />
              <span>Add Student</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* ── 2. Search & Filter Bar ── */}
      <StudentSearchBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        onReset={resetFilters}
        isFiltered={isFiltered}
      />

      {/* ── 3. Students Table ── */}
      <StudentsTable
        candidates={candidates}
        isLoading={isLoading}
        isFiltered={isFiltered}
        schoolYear={schoolYear}
        onAddStudentClick={() =>
          navigate(`/candidates/${encodeURIComponent(schoolYear)}/add`)
        }
        onViewScores={(id) => setScoreCandidateId(id)}
        onEdit={handleOpenEditSingle}
        onDelete={handleOpenDelete}
      />

      {/* ── 4. Candidate Modals ── */}
      <StudentModals
        isSingleModalOpen={isSingleModalOpen}
        onCloseSingleModal={() => setIsSingleModalOpen(false)}
        editingCandidate={editingCandidate}
        schoolYear={schoolYear}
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
    </div>
  );
}

export default SchoolYearStudentsPage;
