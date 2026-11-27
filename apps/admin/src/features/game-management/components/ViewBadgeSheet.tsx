import { createElement } from "react";
import {
  Award,
  Pencil,
  Power,
  Trash2,
  Users,
  Sparkles,
  Target,
} from "lucide-react";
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
import type { GameBadge } from "../types/types";
import { getTierMeta, getBadgeIcon } from "./badges/badgeTableUtils";

interface ViewBadgeSheetProps {
  badge: GameBadge | null;
  open: boolean;
  imageError?: boolean;
  onImageError?: (url?: string | null) => void;
  onClose: () => void;
  onEdit: (badge: GameBadge) => void;
  onToggleActive: (id: string) => void;
  onDelete: (badge: GameBadge) => void;
}

export default function ViewBadgeSheet({
  badge,
  open,
  imageError = false,
  onImageError,
  onClose,
  onEdit,
  onToggleActive,
  onDelete,
}: ViewBadgeSheetProps) {
  if (!open || !badge) return null;

  const tierMeta = getTierMeta(badge);
  const iconComp = getBadgeIcon(badge.icon || badge.iconName);
  const photoUrl = badge.spriteUrl || badge.imageUrl;
  const hasCustomPhoto = Boolean(photoUrl && !imageError);
  const displayName = badge.name || badge.title;
  const xpReward = badge.xpReward ?? badge.xp ?? 50;
  const tierLabel = tierMeta.label.replace(/\s+Tier$/i, "");
  const ruleText =
    badge.unlockCondition ||
    `${badge.triggerRule?.type || "Rule"} >= ${badge.triggerRule?.threshold || 0}`;

  const formatDate = (val?: string | Date) => {
    if (!val) return null;
    try {
      const d = new Date(val);
      if (isNaN(d.getTime())) return null;
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return null;
    }
  };

  const createdStr = formatDate(badge.createdAt);
  const updatedStr = formatDate(badge.updatedAt);

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:max-w-md data-[side=right]:sm:max-w-md sm:max-w-md flex flex-col p-0 gap-0 overflow-hidden bg-background text-foreground"
      >
        {/* Header */}
        <SheetHeader className="p-4 sm:p-5 border-b border-border bg-card shrink-0 gap-3 pr-12">
          <div className="flex items-start gap-3 min-w-0">
            <div className="relative shrink-0">
              {hasCustomPhoto ? (
                <div
                  className={cn(
                    "size-12 sm:size-14 rounded-md overflow-hidden border bg-muted/40 flex items-center justify-center",
                    tierMeta.borderColor
                  )}
                >
                  <img
                    src={photoUrl!}
                    alt={displayName}
                    className="w-full h-full object-cover"
                    onError={() => onImageError?.(photoUrl)}
                  />
                </div>
              ) : (
                <div
                  className={cn(
                    "size-12 sm:size-14 rounded-md border bg-muted/40 flex items-center justify-center",
                    tierMeta.color,
                    tierMeta.borderColor
                  )}
                >
                  {createElement(iconComp, { className: "size-6" })}
                </div>
              )}
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <SheetTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
                  {displayName}
                </SheetTitle>
                <Badge
                  variant={badge.isActive ? "success-light" : "warning-light"}
                  radius="full"
                  className="inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-medium"
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      badge.isActive ? "bg-success" : "bg-warning"
                    )}
                    aria-hidden="true"
                  />
                  {badge.isActive ? "Active" : "Disabled"}
                </Badge>
              </div>
              <SheetDescription className="text-xs text-muted-foreground line-clamp-2">
                {badge.description || "No description provided for this badge."}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Scrollable Body */}
        <ScrollArea className="flex-1 min-h-0 bg-background">
          <div className="p-4 sm:p-5 space-y-4">
            {/* Section 1: Badge Overview */}
            <Frame className="border border-border rounded-md bg-card overflow-hidden p-0 gap-0">
              <FrameHeader className="border-b border-border/60 pb-3">
                <div className="flex items-center justify-between gap-3">
                  <FrameTitle className="text-xs font-semibold flex items-center gap-2">
                    <Award className="size-4 text-primary" aria-hidden="true" />
                    <span>Badge Information</span>
                  </FrameTitle>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onEdit(badge);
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
                      Badge Title
                    </dt>
                    <dd className="text-xs font-semibold text-foreground text-right truncate">
                      {displayName}
                    </dd>
                  </div>

                  {badge.badgeId && (
                    <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                      <dt className="text-xs text-muted-foreground font-normal">
                        Slug Identifier
                      </dt>
                      <dd className="text-xs font-mono text-foreground text-right truncate">
                        {badge.badgeId}
                      </dd>
                    </div>
                  )}

                  <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                    <dt className="text-xs text-muted-foreground font-normal">
                      Tier
                    </dt>
                    <dd className="flex justify-end">
                      <Badge
                        variant="outline"
                        radius="full"
                        className={cn(
                          "inline-flex items-center gap-1 border px-2.5 py-0.5 text-xs font-medium",
                          tierMeta.color,
                          tierMeta.borderColor,
                          tierMeta.bgColor
                        )}
                      >
                        <Sparkles className="size-3" aria-hidden="true" />
                        {tierLabel}
                      </Badge>
                    </dd>
                  </div>

                  <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                    <dt className="text-xs text-muted-foreground font-normal">
                      Category
                    </dt>
                    <dd className="flex justify-end">
                      <Badge
                        variant="secondary"
                        radius="full"
                        className="px-2.5 py-0.5 text-xs font-medium capitalize"
                      >
                        {String(badge.category || "Quest").toLowerCase()}
                      </Badge>
                    </dd>
                  </div>

                  <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                    <dt className="text-xs text-muted-foreground font-normal">
                      XP Reward
                    </dt>
                    <dd className="text-xs font-semibold text-primary text-right tabular-nums">
                      +{xpReward.toLocaleString()} XP
                    </dd>
                  </div>
                </dl>
              </FramePanel>
            </Frame>

            {/* Section 2: Unlock Rule & Stats */}
            <Frame className="border border-border rounded-md bg-card overflow-hidden p-0 gap-0">
              <FrameHeader className="border-b border-border/60 pb-3">
                <FrameTitle className="text-xs font-semibold flex items-center gap-2">
                  <Target className="size-4 text-primary" aria-hidden="true" />
                  <span>Unlock Criteria &amp; Reach</span>
                </FrameTitle>
              </FrameHeader>

              <FramePanel className="p-3">
                <dl className="divide-y divide-border/60">
                  <div className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                    <dt className="text-xs text-muted-foreground font-normal">
                      Unlock Rule
                    </dt>
                    <dd className="text-xs font-medium text-foreground leading-relaxed">
                      {ruleText}
                    </dd>
                  </div>

                  {badge.triggerRule?.type && (
                    <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                      <dt className="text-xs text-muted-foreground font-normal">
                        Trigger Metric
                      </dt>
                      <dd className="text-xs font-mono text-foreground text-right">
                        {badge.triggerRule.type} &ge; {badge.triggerRule.threshold}
                      </dd>
                    </div>
                  )}

                  {badge.confidenceFactor !== undefined && (
                    <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                      <dt className="text-xs text-muted-foreground font-normal">
                        Confidence Factor
                      </dt>
                      <dd className="text-xs font-semibold text-foreground text-right tabular-nums">
                        {badge.confidenceFactor}x
                      </dd>
                    </div>
                  )}

                  <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                    <dt className="text-xs text-muted-foreground font-normal">
                      Unlocked By
                    </dt>
                    <dd className="flex items-center justify-end gap-1.5 text-xs font-semibold text-foreground tabular-nums">
                      <Users
                        className="size-3.5 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span>{badge.unlockedCount ?? 0} Students</span>
                    </dd>
                  </div>

                  {createdStr && (
                    <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                      <dt className="text-xs text-muted-foreground font-normal">
                        Created
                      </dt>
                      <dd className="text-xs text-muted-foreground text-right">
                        {createdStr}
                      </dd>
                    </div>
                  )}

                  {updatedStr && (
                    <div className="py-2.5 first:pt-0 last:pb-0 grid grid-cols-2 items-center gap-4">
                      <dt className="text-xs text-muted-foreground font-normal">
                        Last Updated
                      </dt>
                      <dd className="text-xs text-muted-foreground text-right">
                        {updatedStr}
                      </dd>
                    </div>
                  )}
                </dl>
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
            onClick={() => onToggleActive(badge.id)}
            className={cn(
              "gap-1.5 text-xs font-medium cursor-pointer",
              badge.isActive
                ? "text-amber-600 hover:text-amber-700 border-amber-500/30 hover:bg-amber-500/10 dark:text-amber-400"
                : "text-emerald-600 hover:text-emerald-700 border-emerald-500/30 hover:bg-emerald-500/10 dark:text-emerald-400"
            )}
          >
            <Power className="size-3.5" aria-hidden="true" />
            <span>{badge.isActive ? "Disable Badge" : "Activate Badge"}</span>
          </Button>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onClose();
                onDelete(badge);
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
                onEdit(badge);
              }}
              className="gap-1.5 text-xs font-medium cursor-pointer"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              <span>Edit Badge</span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
