import { Sparkle, Loader2, Medal } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { GameBadge } from "../types/types";
import {
  BadgeArtworkSection,
  BadgeIdentitySection,
  BadgeUnlockCriteriaSection,
  useBadgeEditorForm,
  BADGE_TYPES,
  BADGE_CATEGORIES,
  BOARDQUESTERS_PRESETS,
  ICONS,
} from "./badge-editor";

export { BADGE_TYPES, BADGE_CATEGORIES, BOARDQUESTERS_PRESETS, ICONS };

interface BadgeEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  badge?: GameBadge | null;
  onSave: (badgeData: GameBadge) => void;
  isSaving?: boolean;
}

export function BadgeEditorModal({
  isOpen,
  onClose,
  badge,
  onSave,
  isSaving = false,
}: BadgeEditorModalProps) {
  const {
    formData,
    setFormData,
    uploadingImage,
    imagePreviewUrl,
    selectedFile,
    isCloudUploaded,
    dragOver,
    setDragOver,
    fileInputRef,
    handleTypeChange,
    handleFileSelect,
    handleRemoveImage,
    handleDrop,
    handleApplyPreset,
    handleSubmit,
  } = useBadgeEditorForm({ badge, isOpen, onSave });

  const activeTierMeta =
    BADGE_TYPES.find((t) => t.type === formData.badgeType) || BADGE_TYPES[0];
  const SelectedIconComp =
    ICONS.find((i) => i.name === (formData.iconName || "Medal"))?.Icon || Medal;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full data-[side=right]:w-full data-[side=right]:max-w-xl data-[side=right]:sm:max-w-xl sm:max-w-xl flex flex-col p-0 gap-0 overflow-hidden bg-background text-foreground"
      >
        {/* Sheet Header */}
        <SheetHeader className="px-5 sm:px-6 py-4 border-b border-border bg-background shrink-0 pr-12">
          <div className="flex items-center gap-3.5 min-w-0">
            {imagePreviewUrl ? (
              <div
                className={cn(
                  "size-10 rounded-md overflow-hidden border shrink-0 bg-muted/30 flex items-center justify-center",
                  activeTierMeta.borderColor
                )}
              >
                <img
                  src={imagePreviewUrl}
                  alt={formData.title || "Badge artwork preview"}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div
                className={cn(
                  "size-10 rounded-md border flex items-center justify-center shrink-0",
                  activeTierMeta.bgColor,
                  activeTierMeta.borderColor,
                  activeTierMeta.color
                )}
              >
                <SelectedIconComp className="size-5" aria-hidden="true" />
              </div>
            )}
            <div className="space-y-0.5 min-w-0">
              <SheetTitle className="text-base sm:text-lg font-semibold tracking-tight text-foreground truncate">
                {badge ? "Edit Gamification Badge" : "Create Gamification Badge"}
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Configure badge artwork, fallback icon, metadata, XP reward, and unlock criteria.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Scrollable Single-Column Flat Form Body */}
        <ScrollArea className="flex-1 min-h-0 bg-background">
          <form
            id="badge-editor-form"
            onSubmit={handleSubmit}
            className="divide-y divide-border/70"
          >
            <BadgeArtworkSection
              imagePreviewUrl={imagePreviewUrl}
              selectedFile={selectedFile}
              isCloudUploaded={isCloudUploaded}
              uploadingImage={uploadingImage}
              dragOver={dragOver}
              selectedIconName={formData.iconName || "Medal"}
              fileInputRef={fileInputRef}
              imageUrl={formData.imageUrl}
              onFileSelect={handleFileSelect}
              onRemoveImage={handleRemoveImage}
              onSelectIcon={(iconName) =>
                setFormData((prev) => ({ ...prev, iconName }))
              }
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            />

            <BadgeIdentitySection
              formData={formData}
              onUpdateField={(updates) =>
                setFormData((prev) => ({ ...prev, ...updates }))
              }
              onTypeChange={handleTypeChange}
              onApplyPreset={handleApplyPreset}
            />

            <BadgeUnlockCriteriaSection
              triggerRule={formData.triggerRule}
              isActive={formData.isActive}
              onUpdateTriggerRule={(triggerRule) =>
                setFormData((prev) => ({ ...prev, triggerRule }))
              }
              onToggleActive={(isActive) =>
                setFormData((prev) => ({ ...prev, isActive }))
              }
            />
          </form>
        </ScrollArea>

        {/* Sticky Sheet Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-border bg-background shrink-0 flex items-center justify-between gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground min-w-0">
            <span className={cn("font-medium", activeTierMeta.color)}>
              {activeTierMeta.label}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">+{formData.xp || 100} XP</span>
          </div>

          <div className="flex items-center justify-end gap-2 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={uploadingImage || isSaving}
              className="h-8.5 text-xs font-medium px-4 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="badge-editor-form"
              size="sm"
              disabled={uploadingImage || isSaving}
              className="h-8.5 text-xs font-semibold gap-1.5 px-4 cursor-pointer"
            >
              {uploadingImage ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  <span>Uploading Artwork...</span>
                </>
              ) : isSaving ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  <span>Saving Badge...</span>
                </>
              ) : (
                <>
                  <Sparkle className="size-3.5" aria-hidden="true" />
                  <span>{badge ? "Save Changes" : "Create Badge"}</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default BadgeEditorModal;
