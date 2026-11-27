import { createElement } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Users,
  MoreHorizontal,
  Edit2,
  Eye,
  Power,
  Trash2,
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
import type { RankTier } from "../../types/types";
import { getRankIcon } from "./rankIcons";

interface GetRankColumnsOptions {
  onSelectAll?: (selected: boolean) => void;
  onSelectRank?: (rankId: string, selected: boolean) => void;
  onViewRank: (rank: RankTier) => void;
  onEditRank: (rank: RankTier) => void;
  onDeleteRank: (rank: RankTier) => void;
  onToggleRankActive: (id: string) => void;
  onInspectStudents: (rank: RankTier) => void;
}

export function getRankColumns({
  onSelectAll,
  onSelectRank,
  onViewRank,
  onEditRank,
  onDeleteRank,
  onToggleRankActive,
  onInspectStudents,
}: GetRankColumnsOptions): ColumnDef<RankTier>[] {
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
          aria-label="Select all rank tiers on current page"
          className="cursor-pointer"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(val) => {
            const checked = Boolean(val);
            row.toggleSelected(checked);
            onSelectRank?.(row.original.id, checked);
          }}
          aria-label={`Select ${row.original.title}`}
          className="cursor-pointer"
        />
      ),
    },
    {
      accessorKey: "title",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Rank Tier" />
      ),
      cell: ({ row }) => {
        const rank = row.original;
        const iconComp = getRankIcon(rank.icon);
        return (
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="size-8 rounded-lg flex items-center justify-center text-white shrink-0 shadow-2xs"
              style={{ backgroundColor: rank.color || "#3B82F6" }}
            >
              {createElement(iconComp, { className: "size-4" })}
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() => onViewRank(rank)}
                  className="text-left text-xs font-semibold text-foreground hover:text-primary transition-colors truncate max-w-[190px] cursor-pointer"
                >
                  {rank.title}
                </button>
                {rank.rankId && (
                  <span className="text-[10px] font-mono text-muted-foreground/80 hidden xl:inline truncate max-w-[100px]">
                    {rank.rankId}
                  </span>
                )}
              </div>
              <span className="text-xs text-muted-foreground truncate max-w-[230px]">
                {rank.description}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "minLevel",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Level Bracket" />
      ),
      cell: ({ row }) => {
        const rank = row.original;
        return (
          <Badge
            variant="outline"
            radius="full"
            className="px-2.5 py-0.5 text-xs font-medium tracking-normal whitespace-nowrap"
          >
            Level {rank.minLevel} {rank.maxLevel ? `– ${rank.maxLevel}` : "+"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "minXp",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Min XP" />
      ),
      cell: ({ row }) => (
        <span className="text-xs font-semibold text-primary tabular-nums whitespace-nowrap">
          {row.original.minXp.toLocaleString()} XP
        </span>
      ),
    },
    {
      id: "perks",
      enableSorting: false,
      header: () => (
        <span className="text-xs font-semibold text-muted-foreground">
          Perks
        </span>
      ),
      cell: ({ row }) => {
        const perksList = Array.isArray(row.original.perks)
          ? row.original.perks
          : [];
        if (perksList.length === 0) {
          return (
            <span className="text-xs text-muted-foreground/70">None set</span>
          );
        }
        return (
          <div className="flex items-center gap-1 flex-wrap max-w-[210px]">
            {perksList.slice(0, 2).map((perk, idx) => (
              <Badge
                key={idx}
                variant="secondary"
                radius="full"
                className="px-2 py-0 text-[11px] font-normal truncate max-w-[120px]"
                title={perk}
              >
                {perk}
              </Badge>
            ))}
            {perksList.length > 2 && (
              <span
                className="text-[11px] font-medium text-muted-foreground"
                title={perksList.slice(2).join(", ")}
              >
                +{perksList.length - 2}
              </span>
            )}
          </div>
        );
      },
    },
    {
      accessorFn: (row) => row.studentCount ?? 0,
      id: "studentCount",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Students" />
      ),
      cell: ({ row }) => {
        const rank = row.original;
        const count = rank.studentCount ?? 0;
        return (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onInspectStudents(rank)}
            className="h-7 px-2 -ml-2 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer tabular-nums"
          >
            <Users className="size-3.5 text-primary" aria-hidden="true" />
            <span>{count} Students</span>
          </Button>
        );
      },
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
        const rank = row.original;
        return (
          <div className="flex items-center justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  aria-label={`Actions for ${rank.title}`}
                >
                  <MoreHorizontal className="size-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 text-xs">
                <DropdownMenuItem
                  onClick={() => onViewRank(rank)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Eye
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>View details</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onInspectStudents(rank)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Users
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>Inspect students</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onEditRank(rank)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Edit2
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>Edit rank tier</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onToggleRankActive(rank.id)}
                  className={cn(
                    "cursor-pointer gap-2 text-xs",
                    rank.isActive
                      ? "text-amber-600 focus:text-amber-600 dark:text-amber-400"
                      : "text-success focus:text-success"
                  )}
                >
                  <Power className="size-3.5" aria-hidden="true" />
                  <span>{rank.isActive ? "Disable tier" : "Activate tier"}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDeleteRank(rank)}
                  className="cursor-pointer gap-2 text-xs text-destructive focus:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  <span>Delete rank tier</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
