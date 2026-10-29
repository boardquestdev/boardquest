import { Award, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import type { GameBadge } from "../../types/types";
import BadgeTableRow from "./BadgeTableRow";
import { ColumnHeaderFilter } from "@/components/custom/table";
import { BADGE_TYPES } from "../badge-editor/badgeEditorConstants";

interface BadgesTableProps {
  badges: GameBadge[];
  isLoading: boolean;
  hasActiveFilters: boolean;
  selectedTier?: string;
  onTierChange?: (val: string) => void;
  selectedCategory?: string;
  onCategoryChange?: (val: string) => void;
  selectedStatus?: string;
  onStatusChange?: (val: string) => void;
  imageErrorUrls: Record<string, boolean>;
  onImageError: (url?: string | null) => void;
  onResetFilters: () => void;
  onAddBadge: () => void;
  onEditBadge: (badge: GameBadge) => void;
  onDeleteBadge: (id: string) => void;
  onToggleActive: (id: string) => void;
  pagination?: React.ReactNode;
}

export default function BadgesTable({
  badges,
  isLoading,
  hasActiveFilters,
  selectedTier = "ALL",
  onTierChange,
  selectedCategory = "ALL",
  onCategoryChange,
  selectedStatus = "ALL",
  onStatusChange,
  imageErrorUrls,
  onImageError,
  onResetFilters,
  onAddBadge,
  onEditBadge,
  onDeleteBadge,
  onToggleActive,
  pagination,
}: BadgesTableProps) {
  return (
    <div className="w-full rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs">
      <Table>
        <TableHeader className="bg-muted/40 border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          <TableRow>
            <TableHead className="py-2.5 px-4 font-extrabold">Badge & Artwork</TableHead>
            <TableHead className="py-2.5 px-3 font-extrabold">
              {onTierChange ? (
                <ColumnHeaderFilter
                  title="Tier"
                  selectedValue={selectedTier}
                  onSelect={onTierChange}
                  options={BADGE_TYPES.map((bt) => ({
                    label: <span className={bt.color}>{bt.badgeTag}</span>,
                    value: bt.type,
                  }))}
                />
              ) : (
                "Tier"
              )}
            </TableHead>
            <TableHead className="py-2.5 px-3 font-extrabold">
              {onCategoryChange ? (
                <ColumnHeaderFilter
                  title="Category"
                  selectedValue={selectedCategory}
                  onSelect={onCategoryChange}
                  options={[
                    { label: "🏆 Performance", value: "PERFORMANCE" },
                    { label: "⚡ Speed", value: "SPEED" },
                    { label: "🌟 Mastery", value: "MASTERY" },
                    { label: "✨ Special", value: "SPECIAL" },
                    { label: "🔥 Streak", value: "STREAK" },
                    { label: "⚔️ Quest", value: "QUEST" },
                    { label: "👑 Boss", value: "BOSS" },
                    { label: "📚 Subject", value: "SUBJECT" },
                    { label: "⚡ Exam", value: "EXAM" },
                  ]}
                />
              ) : (
                "Category"
              )}
            </TableHead>
            <TableHead className="py-2.5 px-3 font-extrabold">XP Reward</TableHead>
            <TableHead className="py-2.5 px-3 font-extrabold">Unlock Rule</TableHead>
            <TableHead className="py-2.5 px-3 font-extrabold">Unlocked</TableHead>
            <TableHead className="py-2.5 px-3 font-extrabold">
              {onStatusChange ? (
                <ColumnHeaderFilter
                  title="Status"
                  selectedValue={selectedStatus}
                  onSelect={onStatusChange}
                  options={[
                    { label: "Active", value: "active" },
                    { label: "Disabled", value: "inactive" },
                  ]}
                />
              ) : (
                "Status"
              )}
            </TableHead>
            <TableHead className="py-2.5 px-4 font-extrabold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-border/60">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <TableRow key={idx} className="animate-pulse">
                <TableCell className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-muted shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-3.5 bg-muted rounded w-28" />
                      <div className="h-2.5 bg-muted rounded w-44" />
                    </div>
                  </div>
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="h-4 bg-muted rounded-full w-14" />
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="h-3.5 bg-muted rounded w-16" />
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="h-3.5 bg-muted rounded w-12" />
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="h-3.5 bg-muted rounded w-24" />
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="h-3.5 bg-muted rounded w-16" />
                </TableCell>
                <TableCell className="py-3 px-3">
                  <div className="h-4 bg-muted rounded-full w-10" />
                </TableCell>
                <TableCell className="py-3 px-4 text-right">
                  <div className="h-7 bg-muted rounded w-14 ml-auto" />
                </TableCell>
              </TableRow>
            ))
          ) : badges.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="py-12 px-4 text-center">
                <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-2.5">
                  <div className="w-12 h-12 rounded-2xl bg-muted/60 text-muted-foreground border border-border flex items-center justify-center">
                    <Award className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-foreground">
                    {hasActiveFilters
                      ? "No matching badges found"
                      : "No badges created yet"}
                  </h3>
                  <p className="text-xs text-muted-foreground text-center">
                    {hasActiveFilters
                      ? "Try clearing or modifying your search and filter criteria."
                      : "Create your first gamified achievement badge to award student progress."}
                  </p>
                  {hasActiveFilters ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onResetFilters}
                      className="mt-2 h-8 text-xs cursor-pointer"
                    >
                      Clear All Filters
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={onAddBadge}
                      className="mt-2 h-8 text-xs font-bold gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Create First Badge
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ) : (
            badges.map((badge) => (
              <BadgeTableRow
                key={badge.id}
                badge={badge}
                imageError={Boolean(
                  (badge.spriteUrl || badge.imageUrl) &&
                    imageErrorUrls[badge.spriteUrl || badge.imageUrl || ""]
                )}
                onImageError={onImageError}
                onEditBadge={onEditBadge}
                onDeleteBadge={onDeleteBadge}
                onToggleActive={onToggleActive}
              />
            ))
          )}
        </TableBody>
      </Table>
      {pagination}
    </div>
  );
}
