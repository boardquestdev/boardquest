import { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { GameBadge, BadgeType, BadgeCategory } from "../../types/types";
import {
  BADGE_TYPES,
  BADGE_CATEGORIES,
  BOARDQUESTERS_PRESETS,
  type BoardQuesterPreset,
} from "./badgeEditorConstants";

interface BadgeIdentitySectionProps {
  formData: Partial<GameBadge>;
  onUpdateField: (updates: Partial<GameBadge>) => void;
  onTypeChange: (type: BadgeType) => void;
  onApplyPreset: (preset: BoardQuesterPreset) => void;
}

export default function BadgeIdentitySection({
  formData,
  onUpdateField,
  onTypeChange,
  onApplyPreset,
}: BadgeIdentitySectionProps) {
  const [showPresets, setShowPresets] = useState(false);
  const activePreset = BOARDQUESTERS_PRESETS.find(
    (p) => p.badgeId === formData.badgeId
  );

  return (
    <section className="px-5 sm:px-6 py-5 space-y-4 text-xs">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Details &amp; Identity
        </h3>
        <span className="text-xs text-muted-foreground">
          BoardQuesters Engine
        </span>
      </div>

      {/* Quick Presets (Collapsible) */}
      <Collapsible open={showPresets} onOpenChange={setShowPresets}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="size-3.5 text-amber-500 shrink-0" aria-hidden="true" />
            <span className="text-xs font-medium text-foreground">
              Quick Presets
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {activePreset
                ? `${activePreset.title} (${activePreset.badgeId})`
                : "Standard BoardQuesters slugs"}
            </span>
          </div>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 px-2 text-xs font-medium text-muted-foreground hover:text-foreground gap-1 shrink-0 cursor-pointer"
            >
              <span>{showPresets ? "Hide" : "Browse presets"}</span>
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-150",
                  showPresets && "rotate-180"
                )}
                aria-hidden="true"
              />
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent className="pt-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {BOARDQUESTERS_PRESETS.map((p) => {
              const isActive = formData.badgeId === p.badgeId;
              return (
                <Button
                  key={p.badgeId}
                  variant="ghost"
                  size="xs"
                  type="button"
                  onClick={() => onApplyPreset(p)}
                  className={cn(
                    "h-6.5 px-2.5 rounded-full text-xs font-medium transition-colors cursor-pointer",
                    isActive
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "bg-muted/60 hover:bg-muted text-foreground/85 hover:text-foreground"
                  )}
                >
                  <span>{p.title}</span>
                  <span className="font-mono text-xs opacity-65 ml-1">
                    {p.badgeId}
                  </span>
                </Button>
              );
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5">
        <div className="space-y-1.5">
          <Label htmlFor="title" className="text-xs font-medium text-foreground">
            Badge Title <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="title"
            placeholder="e.g., Speed Master, Master"
            value={formData.title || ""}
            onChange={(e) => {
              const val = e.target.value;
              onUpdateField({
                title: val,
                badgeId: formData.badgeId
                  ? formData.badgeId
                  : val.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
              });
            }}
            className="h-9 text-xs md:text-xs font-medium"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="badgeId"
            className="text-xs font-medium text-foreground flex items-center justify-between"
          >
            <span>
              Badge Slug / ID <span className="text-rose-500">*</span>
            </span>
            <span className="text-xs font-mono font-normal text-muted-foreground">
              Game linking slug
            </span>
          </Label>
          <Input
            id="badgeId"
            placeholder="e.g., speed, master, gold, streak-7"
            value={formData.badgeId || ""}
            onChange={(e) =>
              onUpdateField({
                badgeId: e.target.value
                  .toLowerCase()
                  .replace(/[^a-z0-9-]+/g, "-"),
              })
            }
            className="h-9 text-xs md:text-xs font-mono font-medium"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category" className="text-xs font-medium text-foreground">
            Category
          </Label>
          <Select
            value={formData.category || "QUEST"}
            onValueChange={(val: BadgeCategory) =>
              onUpdateField({ category: val })
            }
          >
            <SelectTrigger
              id="category"
              className="h-9 w-full text-xs font-medium"
            >
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {BADGE_CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value} className="text-xs">
                  <span className="font-semibold mr-1.5">{cat.badgeTag}</span>
                  <span className="text-xs text-muted-foreground">
                    ({cat.label})
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="unlockCondition"
            className="text-xs font-medium text-foreground"
          >
            Unlock Condition Short Text
          </Label>
          <Input
            id="unlockCondition"
            placeholder="e.g., 100% perfect accuracy, 7-day streak"
            value={formData.unlockCondition || ""}
            onChange={(e) =>
              onUpdateField({ unlockCondition: e.target.value })
            }
            className="h-9 text-xs md:text-xs font-medium"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="description"
          className="text-xs font-medium text-foreground"
        >
          Description &amp; Unlock Details <span className="text-rose-500">*</span>
        </Label>
        <Textarea
          id="description"
          placeholder="e.g., Earned by completing a quest with 100% perfect accuracy."
          value={formData.description || ""}
          onChange={(e) => onUpdateField({ description: e.target.value })}
          rows={2}
          className="text-xs md:text-xs min-h-[64px] leading-relaxed"
          required
        />
      </div>

      {/* Tier and XP Reward */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5">
        <div className="space-y-1.5">
          <Label
            htmlFor="badgeType"
            className="text-xs font-medium text-foreground"
          >
            Tier &amp; Visual Theme
          </Label>
          <Select
            value={formData.badgeType || "bronze"}
            onValueChange={(val: BadgeType) => onTypeChange(val)}
          >
            <SelectTrigger
              id="badgeType"
              className="h-9 w-full text-xs font-medium"
            >
              <SelectValue placeholder="Tier" />
            </SelectTrigger>
            <SelectContent>
              {BADGE_TYPES.map((bt) => (
                <SelectItem key={bt.type} value={bt.type} className="text-xs">
                  <span
                    className={`font-semibold flex items-center gap-2 ${bt.color}`}
                  >
                    {bt.badgeTag} ({bt.label})
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="xp"
            className="text-xs font-medium text-foreground"
          >
            XP Milestone Reward
          </Label>
          <Input
            id="xp"
            type="number"
            min={10}
            step={10}
            value={formData.xp || 100}
            onChange={(e) =>
              onUpdateField({ xp: Number(e.target.value) })
            }
            className="h-9 text-xs md:text-xs font-medium tabular-nums"
            required
          />
        </div>
      </div>
    </section>
  );
}
