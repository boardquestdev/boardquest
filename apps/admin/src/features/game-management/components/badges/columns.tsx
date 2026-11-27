import { createElement } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Users,
  MoreHorizontal,
  Edit2,
  Eye,
  Power,
  Trash2,
  Sparkles,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataGridColumnHeader } from "@/components/reui/data-grid/data-grid-column-header";
import { cn } from "@/lib/utils";
import type { GameBadge } from "../../types/types";
import { getTierMeta, getBadgeIcon } from "./badgeTableUtils";

interface GetBadgeColumnsOptions {
  imageErrorUrls: Record<string, boolean>;
  onImageError: (url?: string | null) => void;
  onSelectAll?: (selected: boolean) => void;
  onSelectBadge?: (badgeId: string, selected: boolean) => void;
  onViewBadge: (badge: GameBadge) => void;
  onEditBadge: (badge: GameBadge) => void;
  onDeleteBadge: (id: string) => void;
  onToggleActive: (id: string) => void;
}

export function getBadgeColumns({
  imageErrorUrls,
  onImageError,
  onSelectAll,
  onSelectBadge,
  onViewBadge,
  onEditBadge,
  onDeleteBadge,
  onToggleActive,
}: GetBadgeColumnsOptions): ColumnDef<GameBadge>[] {
  return [
    {
      id: "select",
      enableSorting: false,
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(val) => {
            const checked = Boolean(val);
            table.toggleAllPageRowsSelected(checked);
            onSelectAll?.(checked);
          }}
          aria-label="Select all badges on current page"
          className="cursor-pointer"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(val) => {
            const checked = Boolean(val);
            row.toggleSelected(checked);
            onSelectBadge?.(row.original.id, checked);
          }}
          aria-label={`Select ${row.original.name || row.original.title}`}
          className="cursor-pointer"
        />
      ),
    },
    {
      accessorFn: (row) => row.name || row.title || "",
      id: "name",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Badge" />
      ),
      cell: ({ row }) => {
        const badge = row.original;
        const tierMeta = getTierMeta(badge);
        const iconComp = getBadgeIcon(badge.icon || badge.iconName);
        const photoUrl = badge.spriteUrl || badge.imageUrl;
        const hasCustomPhoto = Boolean(photoUrl && !imageErrorUrls[photoUrl || ""]);
        const displayName = badge.name || badge.title;

        return (
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              {hasCustomPhoto ? (
                <div
                  className={cn(
                    "size-8 rounded-lg overflow-hidden border bg-muted/40 flex items-center justify-center",
                    tierMeta.borderColor
                  )}
                >
                  <img
                    src={photoUrl!}
                    alt={displayName}
                    className="w-full h-full object-cover"
                    onError={() => onImageError(photoUrl)}
                  />
                </div>
              ) : (
                <div
                  className={cn(
                    "size-8 rounded-lg border bg-muted/40 flex items-center justify-center",
                    tierMeta.color,
                    tierMeta.borderColor
                  )}
                >
                  {createElement(iconComp, { className: "size-4" })}
                </div>
              )}
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() => onViewBadge(badge)}
                  className="text-left text-xs font-semibold text-foreground hover:text-primary transition-colors truncate max-w-[190px] cursor-pointer"
                >
                  {displayName}
                </button>
                {badge.badgeId && (
                  <span className="text-[10px] font-mono text-muted-foreground/80 hidden xl:inline truncate max-w-[100px]">
                    {badge.badgeId}
                  </span>
                )}
              </div>
              <span className="text-xs text-muted-foreground truncate max-w-[230px]">
                {badge.description}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      accessorFn: (row) => row.badgeType || row.tier || "standard",
      id: "tier",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Tier" />
      ),
      cell: ({ row }) => {
        const tierMeta = getTierMeta(row.original);
        const label = tierMeta.label.replace(/\s+Tier$/i, "");
        return (
          <Badge
            variant="outline"
            radius="full"
            className={cn(
              "inline-flex items-center gap-1 border px-2.5 py-0.5 text-xs font-medium tracking-normal",
              tierMeta.color,
              tierMeta.borderColor,
              tierMeta.bgColor
            )}
          >
            <Sparkles className="size-3" aria-hidden="true" />
            {label}
          </Badge>
        );
      },
    },
    {
      accessorKey: "category",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Category" />
      ),
      cell: ({ row }) => (
        <Badge
          variant="secondary"
          radius="full"
          className="px-2.5 py-0.5 text-xs font-medium capitalize tracking-normal"
        >
          {String(row.original.category || "Quest").toLowerCase()}
        </Badge>
      ),
    },
    {
      accessorFn: (row) => row.xpReward ?? row.xp ?? 0,
      id: "xpReward",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="XP Reward" />
      ),
      cell: ({ row }) => {
        const xp = row.original.xpReward ?? row.original.xp ?? 50;
        return (
          <span className="text-xs font-semibold text-primary tabular-nums whitespace-nowrap">
            +{xp.toLocaleString()} XP
          </span>
        );
      },
    },
    {
      accessorKey: "unlockCondition",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Unlock Rule" />
      ),
      cell: ({ row }) => {
        const badge = row.original;
        const ruleText =
          badge.unlockCondition ||
          `${badge.triggerRule?.type || "Rule"} >= ${badge.triggerRule?.threshold || 0}`;
        return (
          <span
            className="text-xs text-muted-foreground truncate max-w-[180px] block"
            title={ruleText}
          >
            {ruleText}
          </span>
        );
      },
    },
    {
      accessorFn: (row) => row.unlockedCount ?? 0,
      id: "unlockedCount",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Unlocked" />
      ),
      cell: ({ row }) => (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-normal whitespace-nowrap tabular-nums">
          <Users
            className="size-3.5 text-muted-foreground/70 shrink-0"
            aria-hidden="true"
          />
          {row.original.unlockedCount ?? 0} Students
        </span>
      ),
    },
    {
      accessorFn: (row) => (row.isActive ? "Active" : "Disabled"),
      id: "isActive",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Status" />
      ),
      cell: ({ row }) => {
        const isActive = Boolean(row.original.isActive);
        return (
          <Badge
            variant={isActive ? "success-light" : "warning-light"}
            radius="full"
            className="inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-medium tracking-normal"
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                isActive ? "bg-success" : "bg-warning"
              )}
              aria-hidden="true"
            />
            {isActive ? "Active" : "Disabled"}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      enableSorting: false,
      header: () => (
        <div className="text-right text-xs font-semibold text-muted-foreground">
          Actions
        </div>
      ),
      cell: ({ row }) => {
        const badge = row.original;
        const displayName = badge.name || badge.title;
        return (
          <div className="flex items-center justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  aria-label={`Actions for ${displayName}`}
                >
                  <MoreHorizontal className="size-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 text-xs">
                <DropdownMenuItem
                  onClick={() => onViewBadge(badge)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Eye
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>View details</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onEditBadge(badge)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Edit2
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>Edit badge</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onToggleActive(badge.id)}
                  className={cn(
                    "cursor-pointer gap-2 text-xs",
                    badge.isActive
                      ? "text-amber-600 focus:text-amber-600 dark:text-amber-400"
                      : "text-success focus:text-success"
                  )}
                >
                  <Power className="size-3.5" aria-hidden="true" />
                  <span>{badge.isActive ? "Disable badge" : "Activate badge"}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDeleteBadge(badge.id)}
                  className="cursor-pointer gap-2 text-xs text-destructive focus:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  <span>Delete badge</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
