import { useEffect, useRef, useState } from "react";
import { showFeedback } from "@/components/modal";
import type { RankTier } from "../types/types";
import {
  useGameRanks,
  useCreateRank,
  useUpdateRank,
  useToggleRankActive,
  useDeleteRank,
} from "../api/useGameManagement";
import { RankEditorModal } from "./RankEditorModal";
import ViewRankSheet from "./ViewRankSheet";
import { DataTablePagination } from "@/components/custom/pagination";
import {
  RanksFilterToolbar,
  RanksTable,
  RankStudentsModal,
  DeleteRankModal,
} from "./ranks";

interface RanksManagementTabProps {
  ranks?: RankTier[];
  isLoading?: boolean;
  createTrigger?: number;
  onAddRank?: () => void;
  onEditRank?: (rank: RankTier) => void;
  onDeleteRank?: (id: string) => void;
  onToggleActive?: (id: string) => void;
}

export function RanksManagementTab({
  ranks: propRanks,
  isLoading: propIsLoading,
  createTrigger = 0,
  onAddRank,
  onEditRank,
  onDeleteRank,
  onToggleActive,
}: RanksManagementTabProps = {}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRankIds, setSelectedRankIds] = useState<string[]>([]);

  // Modals & Sheet state
  const [viewingRankId, setViewingRankId] = useState<string | null>(null);
  const [inspectingRank, setInspectingRank] = useState<RankTier | null>(null);
  const [deletingRank, setDeletingRank] = useState<RankTier | null>(null);
  const [isRankModalOpen, setIsRankModalOpen] = useState(false);
  const [editingRank, setEditingRank] = useState<RankTier | null>(null);
  const prevTriggerRef = useRef(createTrigger);

  // Collocated Query & Mutations
  const { data: serverRanks = [], isLoading: isServerRanksLoading } =
    useGameRanks();
  const createRankMutation = useCreateRank();
  const updateRankMutation = useUpdateRank();
  const toggleRankMutation = useToggleRankActive();
  const deleteRankMutation = useDeleteRank();

  // Handlers
  const handleAddRank = () => {
    if (onAddRank) return onAddRank();
    setEditingRank(null);
    setIsRankModalOpen(true);
  };

  useEffect(() => {
    if (createTrigger > prevTriggerRef.current) {
      handleAddRank();
    }
    prevTriggerRef.current = createTrigger;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createTrigger]);

  const handleEditRank = (rank: RankTier) => {
    if (onEditRank) return onEditRank(rank);
    setEditingRank(rank);
    setIsRankModalOpen(true);
  };

  const handleDeleteRank = async (id: string) => {
    if (onDeleteRank) return onDeleteRank(id);
    try {
      await deleteRankMutation.mutateAsync(id);
      setSelectedRankIds((prev) => prev.filter((sid) => sid !== id));
      showFeedback.success("Aspirant rank tier deleted successfully.");
    } catch (err: any) {
      showFeedback.error(
        err?.response?.data?.message || "Failed to delete rank tier."
      );
    }
  };

  const handleToggleRankActive = async (id: string) => {
    if (onToggleActive) return onToggleActive(id);
    try {
      await toggleRankMutation.mutateAsync(id);
      showFeedback.info("Rank tier active status updated.");
    } catch (err: any) {
      showFeedback.error(
        err?.response?.data?.message || "Failed to toggle rank status."
      );
    }
  };

  const handleBulkToggle = async (targetActive: boolean) => {
    const idsToToggle = filteredRanks
      .filter((r) => selectedRankIds.includes(r.id) && r.isActive !== targetActive)
      .map((r) => r.id);

    if (idsToToggle.length === 0) {
      setSelectedRankIds([]);
      return;
    }

    try {
      await Promise.all(
        idsToToggle.map((id) => toggleRankMutation.mutateAsync(id))
      );
      showFeedback.success(
        `${idsToToggle.length} rank tier${idsToToggle.length > 1 ? "s" : ""} ${
          targetActive ? "activated" : "disabled"
        }.`
      );
      setSelectedRankIds([]);
    } catch (err: any) {
      showFeedback.error(
        err?.response?.data?.message || "Failed to update selected rank tiers."
      );
    }
  };

  const handleSaveRank = async (rankData: Partial<RankTier>) => {
    try {
      if (editingRank && editingRank.id) {
        await updateRankMutation.mutateAsync({
          id: editingRank.id,
          data: rankData,
        });
        showFeedback.success("Rank tier updated successfully!");
      } else {
        await createRankMutation.mutateAsync(rankData);
        showFeedback.success("New Aspirant rank tier created!");
      }
      setIsRankModalOpen(false);
    } catch (err: any) {
      showFeedback.error(err?.response?.data?.message || "Failed to save rank tier.");
    }
  };

  const isLoading = propIsLoading ?? isServerRanksLoading;
  const ranks = propRanks ?? serverRanks;

  // Filter ranks
  const filteredRanks = ranks.filter((r) => {
    const matchesSearch =
      !searchTerm.trim() ||
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.rankId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `level ${r.minLevel}`.includes(searchTerm.toLowerCase());

    const matchesStatus =
      selectedStatus === "ALL" ||
      (selectedStatus === "active" && r.isActive) ||
      (selectedStatus === "inactive" && !r.isActive);

    return matchesSearch && matchesStatus;
  });

  const total = filteredRanks.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasNextPage = currentPage < totalPages;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedRanks = filteredRanks.slice(
    startIndex,
    startIndex + pageSize
  );

  const hasActiveFilters = Boolean(searchTerm) || selectedStatus !== "ALL";

  const handleResetFilters = () => {
    setSelectedRankIds([]);
    setSearchTerm("");
    setSelectedStatus("ALL");
    setCurrentPage(1);
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedRankIds(paginatedRanks.map((r) => r.id));
    } else {
      setSelectedRankIds([]);
    }
  };

  const handleSelectRank = (rankId: string, selected: boolean) => {
    setSelectedRankIds((prev) =>
      selected ? [...prev, rankId] : prev.filter((id) => id !== rankId)
    );
  };

  return (
    <div className="w-full">
      {/* Unified ReUI Directory Frame matching Users Page */}
      <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
        <RanksFilterToolbar
          searchTerm={searchTerm}
          onSearchChange={(v) => {
            setSelectedRankIds([]);
            setSearchTerm(v);
            setCurrentPage(1);
          }}
          selectedStatus={selectedStatus}
          onStatusChange={(v) => {
            setSelectedRankIds([]);
            setSelectedStatus(v);
            setCurrentPage(1);
          }}
          onResetFilters={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
          selectedCount={selectedRankIds.length}
          onClearSelection={() => setSelectedRankIds([])}
          onBulkActivate={() => handleBulkToggle(true)}
          onBulkDeactivate={() => handleBulkToggle(false)}
        />

        <RanksTable
          ranks={paginatedRanks}
          isLoading={isLoading}
          hasActiveFilters={hasActiveFilters}
          selectedRankIds={selectedRankIds}
          onSelectAll={handleSelectAll}
          onSelectRank={handleSelectRank}
          onResetFilters={handleResetFilters}
          onAddRank={handleAddRank}
          onViewRank={(rank) => setViewingRankId(rank.id)}
          onEditRank={handleEditRank}
          onDeleteRank={setDeletingRank}
          onToggleRankActive={handleToggleRankActive}
          onInspectStudents={setInspectingRank}
          pagination={
            (filteredRanks.length > 0 || isLoading) && (
              <DataTablePagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredRanks.length}
                pageSize={pageSize}
                pageSizeOptions={[10, 20, 30, 50]}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setCurrentPage(1);
                }}
                hasNextPage={hasNextPage}
                hasPreviousPage={currentPage > 1}
                onNext={() => hasNextPage && setCurrentPage((p) => p + 1)}
                onPrevious={() => currentPage > 1 && setCurrentPage((p) => p - 1)}
                itemLabel="rank tiers"
                isLoading={isLoading}
                variant="table-footer"
              />
            )
          }
        />
      </div>

      {/* Right-side Rank Info Sheet */}
      {(() => {
        const viewingRank =
          filteredRanks.find((r) => r.id === viewingRankId) ?? null;
        return (
          <ViewRankSheet
            rank={viewingRank}
            open={Boolean(viewingRankId)}
            onClose={() => setViewingRankId(null)}
            onEdit={handleEditRank}
            onToggleActive={handleToggleRankActive}
            onDelete={setDeletingRank}
            onInspectStudents={setInspectingRank}
          />
        );
      })()}

      {/* Inspect Enrolled Students Modal */}
      <RankStudentsModal
        rank={inspectingRank}
        onClose={() => setInspectingRank(null)}
      />

      {/* Delete Rank Confirmation Modal */}
      <DeleteRankModal
        deletingRank={deletingRank}
        onClose={() => setDeletingRank(null)}
        onConfirm={async (id) => {
          await handleDeleteRank(id);
          setDeletingRank(null);
        }}
      />

      {/* Create / Edit Modal */}
      <RankEditorModal
        isOpen={isRankModalOpen}
        onClose={() => setIsRankModalOpen(false)}
        rank={editingRank}
        onSave={handleSaveRank}
      />
    </div>
  );
}
