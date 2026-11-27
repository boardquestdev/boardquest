import { useEffect, useRef, useState } from "react";
import { showFeedback } from "@/components/modal";
import type { GameBadge } from "../types/types";
import { BadgeEditorModal } from "./BadgeEditorModal";
import ViewBadgeSheet from "./ViewBadgeSheet";
import {
  useGameBadges,
  useCreateBadge,
  useUpdateBadge,
  useToggleBadgeActive,
  useDeleteBadge,
} from "../api/useGameManagement";
import { DataTablePagination } from "@/components/custom/pagination";
import { BadgesFilterToolbar, BadgesTable, DeleteBadgeDialog } from "./badges";

interface BadgesManagementTabProps {
  badges?: GameBadge[];
  isLoading?: boolean;
  createTrigger?: number;
  onAddBadge?: () => void;
  onEditBadge?: (badge: GameBadge) => void;
  onDeleteBadge?: (id: string) => void;
  onToggleActive?: (id: string) => void;
}

export function BadgesManagementTab({
  badges: propBadges,
  isLoading: propIsLoading,
  createTrigger = 0,
  onAddBadge,
  onEditBadge,
  onDeleteBadge,
  onToggleActive,
}: BadgesManagementTabProps = {}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedTier, setSelectedTier] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedBadgeIds, setSelectedBadgeIds] = useState<string[]>([]);
  const [imageErrorUrls, setImageErrorUrls] = useState<Record<string, boolean>>(
    {}
  );

  // Query & Mutations
  const { data: serverBadges, isLoading: isBadgesLoading } = useGameBadges({
    search: searchTerm,
    category: selectedCategory,
    badgeType: selectedTier,
    status: selectedStatus,
  });

  const createBadgeMutation = useCreateBadge();
  const updateBadgeMutation = useUpdateBadge();
  const toggleBadgeMutation = useToggleBadgeActive();
  const deleteBadgeMutation = useDeleteBadge();

  // Modal & Sheet states
  const [viewingBadgeId, setViewingBadgeId] = useState<string | null>(null);
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);
  const [editingBadge, setEditingBadge] = useState<GameBadge | null>(null);
  const [deletingBadge, setDeletingBadge] = useState<GameBadge | null>(null);
  const prevTriggerRef = useRef(createTrigger);

  // Handlers
  const handleAddBadge = () => {
    if (onAddBadge) return onAddBadge();
    setEditingBadge(null);
    setIsBadgeModalOpen(true);
  };

  useEffect(() => {
    if (createTrigger > prevTriggerRef.current) {
      handleAddBadge();
    }
    prevTriggerRef.current = createTrigger;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createTrigger]);

  const handleEditBadge = (badge: GameBadge) => {
    if (onEditBadge) return onEditBadge(badge);
    setEditingBadge(badge);
    setIsBadgeModalOpen(true);
  };

  const handleDeleteBadge = async (id: string) => {
    if (onDeleteBadge) return onDeleteBadge(id);
    try {
      await deleteBadgeMutation.mutateAsync(id);
      setSelectedBadgeIds((prev) => prev.filter((sid) => sid !== id));
      showFeedback.success("Gamification badge deleted successfully.");
    } catch (err: any) {
      showFeedback.error(err?.response?.data?.message || "Failed to delete badge.");
    }
  };

  const handleToggleActive = async (id: string) => {
    if (onToggleActive) return onToggleActive(id);
    try {
      await toggleBadgeMutation.mutateAsync(id);
      showFeedback.info("Badge status updated.");
    } catch (err: any) {
      showFeedback.error(
        err?.response?.data?.message || "Failed to toggle badge status."
      );
    }
  };

  const handleBulkToggle = async (targetActive: boolean) => {
    const idsToToggle = filteredBadges
      .filter((b) => selectedBadgeIds.includes(b.id) && b.isActive !== targetActive)
      .map((b) => b.id);

    if (idsToToggle.length === 0) {
      setSelectedBadgeIds([]);
      return;
    }

    try {
      await Promise.all(
        idsToToggle.map((id) => toggleBadgeMutation.mutateAsync(id))
      );
      showFeedback.success(
        `${idsToToggle.length} badge${idsToToggle.length > 1 ? "s" : ""} ${
          targetActive ? "activated" : "disabled"
        }.`
      );
      setSelectedBadgeIds([]);
    } catch (err: any) {
      showFeedback.error(
        err?.response?.data?.message || "Failed to update selected badges."
      );
    }
  };

  const handleSaveBadge = async (badgeData: GameBadge) => {
    try {
      if (editingBadge && editingBadge.id) {
        await updateBadgeMutation.mutateAsync({
          id: editingBadge.id,
          data: badgeData,
        });
        showFeedback.success("Badge updated successfully!");
      } else {
        await createBadgeMutation.mutateAsync(badgeData);
        setCurrentPage(1);
        showFeedback.success("New gamification badge created!");
      }
      setIsBadgeModalOpen(false);
    } catch (err: any) {
      showFeedback.error(err?.response?.data?.message || "Failed to save badge.");
    }
  };

  const isLoading = propIsLoading ?? isBadgesLoading;
  const filteredBadges = serverBadges || propBadges || [];
  const total = filteredBadges.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasNextPage = currentPage < totalPages;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedBadges = filteredBadges.slice(
    startIndex,
    startIndex + pageSize
  );

  const handleImageError = (url?: string | null) => {
    if (!url) return;
    setImageErrorUrls((prev) => ({ ...prev, [url]: true }));
  };

  const hasActiveFilters =
    Boolean(searchTerm) ||
    selectedCategory !== "ALL" ||
    selectedTier !== "ALL" ||
    selectedStatus !== "ALL";

  const handleResetFilters = () => {
    setSelectedBadgeIds([]);
    setSearchTerm("");
    setSelectedCategory("ALL");
    setSelectedTier("ALL");
    setSelectedStatus("ALL");
    setCurrentPage(1);
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedBadgeIds(paginatedBadges.map((b) => b.id));
    } else {
      setSelectedBadgeIds([]);
    }
  };

  const handleSelectBadge = (badgeId: string, selected: boolean) => {
    setSelectedBadgeIds((prev) =>
      selected ? [...prev, badgeId] : prev.filter((id) => id !== badgeId)
    );
  };

  return (
    <div className="w-full">
      {/* Unified ReUI Directory Frame matching Users Page */}
      <div className="rounded-md bg-card ring-1 ring-foreground/10 overflow-hidden">
        <BadgesFilterToolbar
          searchTerm={searchTerm}
          onSearchChange={(val) => {
            setSelectedBadgeIds([]);
            setSearchTerm(val);
            setCurrentPage(1);
          }}
          selectedCategory={selectedCategory}
          onCategoryChange={(val) => {
            setSelectedBadgeIds([]);
            setSelectedCategory(val);
            setCurrentPage(1);
          }}
          selectedTier={selectedTier}
          onTierChange={(val) => {
            setSelectedBadgeIds([]);
            setSelectedTier(val);
            setCurrentPage(1);
          }}
          selectedStatus={selectedStatus}
          onStatusChange={(val) => {
            setSelectedBadgeIds([]);
            setSelectedStatus(val);
            setCurrentPage(1);
          }}
          onResetFilters={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
          selectedCount={selectedBadgeIds.length}
          onClearSelection={() => setSelectedBadgeIds([])}
          onBulkActivate={() => handleBulkToggle(true)}
          onBulkDeactivate={() => handleBulkToggle(false)}
        />

        <BadgesTable
          badges={paginatedBadges}
          isLoading={isLoading}
          hasActiveFilters={hasActiveFilters}
          selectedBadgeIds={selectedBadgeIds}
          onSelectAll={handleSelectAll}
          onSelectBadge={handleSelectBadge}
          imageErrorUrls={imageErrorUrls}
          onImageError={handleImageError}
          onResetFilters={handleResetFilters}
          onAddBadge={handleAddBadge}
          onViewBadge={(badge) => setViewingBadgeId(badge.id)}
          onEditBadge={handleEditBadge}
          onDeleteBadge={(id) => {
            const badgeToDelete = filteredBadges.find((b) => b.id === id);
            if (badgeToDelete) {
              setDeletingBadge(badgeToDelete);
            }
          }}
          onToggleActive={handleToggleActive}
          pagination={
            (filteredBadges.length > 0 || isLoading) && (
              <DataTablePagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredBadges.length}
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
                itemLabel="badges"
                isLoading={isLoading}
                variant="table-footer"
              />
            )
          }
        />
      </div>

      {/* Right-side Badge Info Sheet */}
      {(() => {
        const viewingBadge =
          filteredBadges.find((b) => b.id === viewingBadgeId) ?? null;
        const photoUrl = viewingBadge?.spriteUrl || viewingBadge?.imageUrl;
        return (
          <ViewBadgeSheet
            badge={viewingBadge}
            open={Boolean(viewingBadgeId)}
            imageError={Boolean(photoUrl && imageErrorUrls[photoUrl])}
            onImageError={handleImageError}
            onClose={() => setViewingBadgeId(null)}
            onEdit={handleEditBadge}
            onToggleActive={handleToggleActive}
            onDelete={setDeletingBadge}
          />
        );
      })()}

      {/* Create / Edit Modal */}
      <BadgeEditorModal
        isOpen={isBadgeModalOpen}
        onClose={() => setIsBadgeModalOpen(false)}
        badge={editingBadge}
        onSave={handleSaveBadge}
      />

      {/* Delete Confirmation Modal */}
      <DeleteBadgeDialog
        deletingBadge={deletingBadge}
        onClose={() => setDeletingBadge(null)}
        onConfirm={async (id) => {
          await handleDeleteBadge(id);
          setDeletingBadge(null);
        }}
      />
    </div>
  );
}
