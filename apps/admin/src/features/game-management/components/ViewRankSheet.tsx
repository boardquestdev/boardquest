import { createElement } from "react";
import { Crown, Pencil, Power, Trash2, Users, Sparkles } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Frame,
  FrameHeader,
  FrameTitle,
  FramePanel,
} from "@/components/reui/frame";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RankTier } from "../types/types";
import { getRankIcon } from "./ranks/rankIcons";

interface ViewRankSheetProps {
  rank: RankTier | null;
  open: boolean;
  onClose: () => void;
  onEdit: (rank: RankTier) => void;
  onToggleActive: (id: string) => void;
  onDelete: (rank: RankTier) => void;
  onInspectStudents: (rank: RankTier) => void;
}

export default function ViewRankSheet({
  rank,
  open,
  onClose,
  onEdit,
  onToggleActive,
  onDelete,
  onInspectStudents,
}: ViewRankSheetProps) {
  if (!open || !rank) return null;

  const iconComp = getRankIcon(rank.icon);
  const perksList = Array.isArray(rank.perks) ? rank.perks : [];

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:max-w-md data-[side=right]:sm:max-w-md sm:max-w-md flex flex-col p-0 gap-0 overflow-hidden bg-background text-foreground"
      >
        {/* Header */}
        <SheetHeader className="p-4 sm:p-5 border-b border-border bg-card shrink-0 gap-3 pr-12">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="size-12 sm:size-14 rounded-md flex items-center justify-center text-white shrink-0 shadow-2xs"
              style={{ backgroundColor: rank.color || "#3B82F6" }}
            >
              {createElement(iconComp, { className: "size-6" })}
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <SheetTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
                  {rank.title}
                </SheetTitle>
                <Badge
                  variant={rank.isActive ? "success-light" : "warning-light"}
                  radius="full"
                  className="inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-medium"
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      rank.isActive ? "bg-success" : "bg-warning"
                    )}
                    aria-hidden="true"
                  />
                  {rank.isActive ? "Active" : "Disabled"}
                </Badge>
              </div>
              <SheetDescription className="text-xs text-muted-foreground line-clamp-2">
                {rank.description || "No description provided for this rank tier."}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Scrollable Body */}
        <ScrollArea className="flex-1 min-h-0 bg-background">
          <div className="p-4 sm:p-5 space-y-4">
            <Frame className="border border-border rounded-md bg-card overflow-hidden p-0 gap-0">
              <FrameHeader className="border-b border-border/60 pb-3">
                <div className="flex items-center justify-between gap-3">
                  <FrameTitle className="text-xs font-semibold flex items-center gap-2">
                    <Crown className="size-4 text-primary" aria-hidden="true" />
                    <span>Rank Tier Information</span>
                  </FrameTitle>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onEdit(rank);
                    }}
                    className="gap-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <Pencil
                      className="size-3.5 text-primary"
                      aria-hidden="true"
                    />
                    <span>Edit</span>
                  </Button>
                </div>
              </FrameHeader>

              <FramePanel className="p-3">
                <dl className="divide-y divide-border/60">
                  <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                    <dt className="text-xs text-muted-foreground font-normal">
                      Tier Title
                    </dt>
                    <dd className="text-xs font-semibold text-foreground text-right truncate">
                      {rank.title}
                    </dd>
                  </div>

                  {rank.rankId && (
                    <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                      <dt className="text-xs text-muted-foreground font-normal">
                        Slug Identifier
                      </dt>
                      <dd className="text-xs font-mono text-foreground text-right truncate">
                        {rank.rankId}
                      </dd>
                    </div>
                  )}

                  <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                    <dt className="text-xs text-muted-foreground font-normal">
                      Level Bracket
                    </dt>
                    <dd className="flex justify-end">
                      <Badge
                        variant="outline"
                        radius="full"
                        className="px-2.5 py-0.5 text-xs font-medium"
                      >
                        Level {rank.minLevel}{" "}
                        {rank.maxLevel ? `– ${rank.maxLevel}` : "+"}
                      </Badge>
                    </dd>
                  </div>

                  <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                    <dt className="text-xs text-muted-foreground font-normal">
                      Minimum XP
                    </dt>
                    <dd className="text-xs font-semibold text-primary text-right tabular-nums">
                      {rank.minXp.toLocaleString()} XP
                    </dd>
                  </div>

                  <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                    <dt className="text-xs text-muted-foreground font-normal">
                      Enrolled Students
                    </dt>
                    <dd className="flex justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          onClose();
                          onInspectStudents(rank);
                        }}
                        className="h-7 px-2 text-xs font-semibold text-foreground gap-1.5 cursor-pointer tabular-nums"
                      >
                        <Users
                          className="size-3.5 text-primary"
                          aria-hidden="true"
                        />
                        <span>{rank.studentCount ?? 0} Students</span>
                      </Button>
                    </dd>
                  </div>
                </dl>
              </FramePanel>
            </Frame>

            <Frame className="border border-border rounded-md bg-card overflow-hidden p-0 gap-0">
              <FrameHeader className="border-b border-border/60 pb-3">
                <FrameTitle className="text-xs font-semibold flex items-center gap-2">
                  <Sparkles
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  <span>Progression Perks</span>
                </FrameTitle>
              </FrameHeader>

              <FramePanel className="p-3">
                {perksList.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {perksList.map((perk, idx) => (
                      <Badge
                        key={idx}
                        variant="secondary"
                        radius="full"
                        className="px-2.5 py-0.5 text-xs font-normal"
                      >
                        {perk}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No progression perks configured for this rank tier.
                  </p>
                )}
              </FramePanel>
            </Frame>
          </div>
        </ScrollArea>

        {/* Footer Actions */}
        <div className="p-3.5 px-5 border-t border-border bg-card shrink-0 flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onToggleActive(rank.id)}
            className={cn(
              "gap-1.5 text-xs font-medium cursor-pointer",
              rank.isActive
                ? "text-amber-600 hover:text-amber-700 border-amber-500/30 hover:bg-amber-500/10 dark:text-amber-400"
                : "text-emerald-600 hover:text-emerald-700 border-emerald-500/30 hover:bg-emerald-500/10 dark:text-emerald-400"
            )}
          >
            <Power className="size-3.5" aria-hidden="true" />
            <span>{rank.isActive ? "Disable Tier" : "Activate Tier"}</span>
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onClose();
                onDelete(rank);
              }}
              className="gap-1.5 text-xs font-medium text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              <span>Delete</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onClose();
                onEdit(rank);
              }}
              className="gap-1.5 text-xs font-medium cursor-pointer"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              <span>Edit Rank</span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
