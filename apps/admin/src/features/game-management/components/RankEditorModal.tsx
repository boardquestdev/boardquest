import React from "react";
import { Loader2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  type RankEditorModalProps,
  getRankIconComponent,
  useRankEditorForm,
  RankLevelRangeSection,
  RankAppearanceSection,
} from "./rank-editor";

export type { RankEditorModalProps };

export function RankEditorModal({
  isOpen,
  onClose,
  rank,
  onSave,
  isSaving = false,
}: RankEditorModalProps) {
  const {
    isEditing,
    title,
    setTitle,
    description,
    setDescription,
    minLevel,
    setMinLevel,
    maxLevel,
    setMaxLevel,
    isUncapped,
    handleToggleUncapped,
    icon,
    setIcon,
    color,
    setColor,
    isActive,
    setIsActive,
    calculatedMinXp,
    handleSubmit,
  } = useRankEditorForm({
    isOpen,
    rank,
    onSave,
  });

  const selectedIconComp = getRankIconComponent(icon);

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:max-w-lg data-[side=right]:sm:max-w-lg sm:max-w-lg flex flex-col p-0 gap-0 overflow-hidden bg-background text-foreground"
      >
        <SheetHeader className="p-4 sm:p-5 border-b border-border bg-card shrink-0 pr-12">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="p-2.5 rounded-md text-white shadow-2xs flex items-center justify-center shrink-0"
              style={{ backgroundColor: color }}
            >
              {React.createElement(selectedIconComp, { className: "size-5" })}
            </div>
            <div className="space-y-0.5 min-w-0">
              <SheetTitle className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                {isEditing ? "Edit Aspirant Rank Tier" : "Create New Rank Tier"}
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Configure student progression level requirements, icon styling, and XP thresholds.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 min-h-0 bg-background">
          <form
            id="rank-editor-form"
            onSubmit={handleSubmit}
            className="p-4 sm:p-5 space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="rank-title" className="text-xs font-semibold text-foreground">
                Rank Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="rank-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Master Diagnostician"
                required
                className="h-9 text-xs font-medium bg-card"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rank-desc" className="text-xs font-semibold text-foreground">
                Description &amp; Criteria
              </Label>
              <Textarea
                id="rank-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly explain what achievements or milestones this rank represents..."
                rows={2}
                className="text-xs resize-none bg-card"
              />
            </div>

            <RankLevelRangeSection
              minLevel={minLevel}
              onMinLevelChange={setMinLevel}
              maxLevel={maxLevel}
              onMaxLevelChange={setMaxLevel}
              isUncapped={isUncapped}
              onToggleUncapped={handleToggleUncapped}
              calculatedMinXp={calculatedMinXp}
            />

            <RankAppearanceSection
              icon={icon}
              onIconChange={setIcon}
              color={color}
              onColorChange={setColor}
            />

            <div className="flex items-center justify-between p-3.5 rounded-md border border-border bg-card">
              <div>
                <Label htmlFor="rank-status-toggle" className="text-xs font-semibold text-foreground cursor-pointer">
                  Active Status
                </Label>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  When enabled, students can attain this rank tier in BoardQuesters.
                </p>
              </div>
              <Switch
                id="rank-status-toggle"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
          </form>
        </ScrollArea>

        <div className="p-3.5 px-5 border-t border-border bg-card shrink-0 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSaving}
            className="h-8.5 text-xs font-medium px-4 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="rank-editor-form"
            size="sm"
            disabled={isSaving || !title.trim()}
            className="h-8.5 text-xs font-semibold gap-1.5 px-4 cursor-pointer"
          >
            {isSaving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
            <span>
              {isSaving
                ? "Saving Rank..."
                : isEditing
                  ? "Save Changes"
                  : "Create Rank Tier"}
            </span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default RankEditorModal;
