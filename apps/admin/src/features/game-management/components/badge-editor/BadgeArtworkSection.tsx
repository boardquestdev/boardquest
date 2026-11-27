import { useState, type RefObject } from "react";
import {
  UploadCloud,
  Loader2,
  CheckCircle2,
  Eye,
  X,
  ChevronDown,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { ICONS } from "./badgeEditorConstants";

interface BadgeArtworkSectionProps {
  imagePreviewUrl: string;
  selectedFile: File | null;
  isCloudUploaded: boolean;
  uploadingImage: boolean;
  dragOver: boolean;
  selectedIconName: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  imageUrl?: string | null;
  onFileSelect: (file: File) => void;
  onRemoveImage: () => void;
  onSelectIcon: (iconName: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
}

export default function BadgeArtworkSection({
  imagePreviewUrl,
  selectedFile,
  isCloudUploaded,
  uploadingImage,
  dragOver,
  selectedIconName,
  fileInputRef,
  imageUrl,
  onFileSelect,
  onRemoveImage,
  onSelectIcon,
  onDragOver,
  onDragLeave,
  onDrop,
}: BadgeArtworkSectionProps) {
  const [showFallbackIcons, setShowFallbackIcons] = useState(false);
  const selectedIconMeta =
    ICONS.find((item) => item.name === selectedIconName) || ICONS[0];
  const SelectedIcon = selectedIconMeta.Icon;

  return (
    <section className="px-5 sm:px-6 py-5 space-y-5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Artwork &amp; Iconography
        </h3>
        <span className="text-xs text-muted-foreground font-mono">
          badge_icon_image
        </span>
      </div>

      {/* Custom Artwork Upload */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-medium text-foreground">
            Custom Artwork
          </Label>
          <span className="text-xs text-muted-foreground">Optional</span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              onFileSelect(e.target.files[0]);
            }
          }}
        />

        {imagePreviewUrl ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 py-1 flex-wrap sm:flex-nowrap">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative size-12 rounded-md overflow-hidden border border-border bg-muted/30 flex items-center justify-center shrink-0">
                  {uploadingImage ? (
                    <Loader2 className="size-5 text-primary animate-spin" />
                  ) : (
                    <img
                      src={imagePreviewUrl}
                      alt="Badge Artwork Preview"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                    {isCloudUploaded ? (
                      <>
                        <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
                        <span className="text-emerald-700 dark:text-emerald-400">
                          Cloud Storage Artwork
                        </span>
                      </>
                    ) : (
                      <>
                        <Eye className="size-3.5 text-amber-500 shrink-0" />
                        <span className="text-amber-700 dark:text-amber-400">
                          Local Preview (Pending Upload)
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate max-w-xs mt-0.5 font-mono">
                    {selectedFile
                      ? `${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`
                      : imageUrl || "Ready for badge display"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-7.5 px-2.5 text-xs font-medium cursor-pointer"
                >
                  Change
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={uploadingImage}
                  onClick={onRemoveImage}
                  className="h-7.5 px-2 text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 font-medium cursor-pointer"
                >
                  <X className="size-3.5 mr-1" />
                  Remove
                </Button>
              </div>
            </div>

            {selectedFile && !isCloudUploaded && (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                Previewing local file — it will automatically upload to Supabase Storage when you save.
              </p>
            )}
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={cn(
              "border border-dashed rounded-md px-3.5 py-3 flex items-center gap-3 cursor-pointer transition-colors",
              dragOver
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-muted/40"
            )}
          >
            <div className="size-9 rounded-md bg-muted/60 text-muted-foreground flex items-center justify-center shrink-0">
              {uploadingImage ? (
                <Loader2 className="size-4.5 animate-spin text-primary" />
              ) : (
                <UploadCloud className="size-4.5" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground">
                {uploadingImage
                  ? "Uploading artwork to Cloud Storage..."
                  : "Click or drag & drop badge artwork"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                PNG, JPG, WEBP, SVG — previews instantly before upload
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Fallback Icon Picker (Collapsible) */}
      <Collapsible open={showFallbackIcons} onOpenChange={setShowFallbackIcons}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <SelectedIcon className="size-3.5 text-primary shrink-0" aria-hidden="true" />
            <span className="text-xs font-medium text-foreground">
              Fallback Icon
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {selectedIconMeta.label} · Used when no artwork is uploaded
            </span>
          </div>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="h-7 px-2 text-xs font-medium text-muted-foreground hover:text-foreground gap-1 shrink-0 cursor-pointer"
            >
              <span>{showFallbackIcons ? "Hide" : "Choose icon"}</span>
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-150",
                  showFallbackIcons && "rotate-180"
                )}
                aria-hidden="true"
              />
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent className="pt-2.5">
          <div className="grid grid-cols-7 sm:grid-cols-10 gap-1">
            {ICONS.map(({ name, Icon, label }) => {
              const isSelected = selectedIconName === name;
              return (
                <Button
                  key={name}
                  variant="ghost"
                  type="button"
                  onClick={() => onSelectIcon(name)}
                  title={label}
                  aria-label={label}
                  aria-pressed={isSelected}
                  className={cn(
                    "h-9 w-full rounded-md transition-colors flex items-center justify-center p-0 cursor-pointer",
                    isSelected
                      ? "bg-primary/12 text-primary ring-1 ring-primary/40 hover:bg-primary/15"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                </Button>
              );
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
