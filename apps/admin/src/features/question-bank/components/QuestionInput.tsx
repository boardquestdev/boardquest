import React, { useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Image as ImageIcon,
  X,
  Loader2,
  UploadCloud,
  Maximize2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  List,
  ListOrdered,
  Subscript,
  Superscript,
  Link as LinkIcon,
  Eye,
  PenLine,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { uploadQuestionImage, fileToBase64 } from "../services/questionImageUploadService";
import { showFeedback } from "@/components/modal";
import { FormattedText } from "@/components/common/FormattedText";

type FormatAction =
  | "bold"
  | "italic"
  | "underline"
  | "strikethrough"
  | "highlight"
  | "subscript"
  | "superscript"
  | "bullet"
  | "numbered"
  | "link";

interface QuestionInputProps {
  questionWording: string;
  setQuestionWording: (value: string) => void;
  feedback?: string;
  setFeedback?: (value: string) => void;
  imageUrl?: string;
  setImageUrl?: (value: string) => void;
  placeholder?: string;
  feedbackPlaceholder?: string;
}

export function QuestionInput({
  questionWording,
  setQuestionWording,
  feedback = "",
  setFeedback,
  imageUrl = "",
  setImageUrl,
  placeholder = "What is the primary source of coral calcium?",
  feedbackPlaceholder = "Description (Optional)",
}: QuestionInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const feedbackRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  const [feedbackMode, setFeedbackMode] = useState<"write" | "preview">("write");
  const [isFeedbackFocused, setIsFeedbackFocused] = useState(false);

  const applyFormatting = (
    textarea: HTMLTextAreaElement | null,
    setText: (val: string) => void,
    type: FormatAction
  ) => {
    if (!textarea) return;

    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;
    const val = textarea.value;
    const selected = val.substring(start, end);

    let prefix = "";
    let suffix = "";
    let defaultPlaceholder = "";

    switch (type) {
      case "bold":
        prefix = "**";
        suffix = "**";
        defaultPlaceholder = "bold text";
        break;
      case "italic":
        prefix = "*";
        suffix = "*";
        defaultPlaceholder = "italic text";
        break;
      case "underline":
        prefix = "<u>";
        suffix = "</u>";
        defaultPlaceholder = "underlined text";
        break;
      case "strikethrough":
        prefix = "~~";
        suffix = "~~";
        defaultPlaceholder = "strikethrough text";
        break;
      case "highlight":
        prefix = "==";
        suffix = "==";
        defaultPlaceholder = "highlighted text";
        break;
      case "subscript":
        prefix = "<sub>";
        suffix = "</sub>";
        defaultPlaceholder = "subscript";
        break;
      case "superscript":
        prefix = "<sup>";
        suffix = "</sup>";
        defaultPlaceholder = "superscript";
        break;
      case "bullet":
        prefix = "- ";
        suffix = "";
        defaultPlaceholder = "list item";
        break;
      case "numbered":
        prefix = "1. ";
        suffix = "";
        defaultPlaceholder = "list item";
        break;
      case "link":
        prefix = "[";
        suffix = "](https://)";
        defaultPlaceholder = "link text";
        break;
    }

    const prefixLen = prefix.length;
    const suffixLen = suffix.length;
    let newText: string;
    let newCursorStart = start;
    let newCursorEnd = end;

    if (
      suffixLen > 0 &&
      selected.length >= prefixLen + suffixLen &&
      selected.startsWith(prefix) &&
      selected.endsWith(suffix)
    ) {
      // Toggle off inside selection
      const unwrapped = selected.slice(prefixLen, -suffixLen);
      newText = val.substring(0, start) + unwrapped + val.substring(end);
      newCursorStart = start;
      newCursorEnd = start + unwrapped.length;
    } else if (
      suffixLen > 0 &&
      start >= prefixLen &&
      val.substring(start - prefixLen, start) === prefix &&
      val.substring(end, end + suffixLen) === suffix
    ) {
      // Toggle off outside selection
      newText =
        val.substring(0, start - prefixLen) +
        selected +
        val.substring(end + suffixLen);
      newCursorStart = start - prefixLen;
      newCursorEnd = end - prefixLen;
    } else if (selected.length > 0) {
      // Wrap selection
      newText =
        val.substring(0, start) + prefix + selected + suffix + val.substring(end);
      newCursorStart = start + prefixLen;
      newCursorEnd = end + prefixLen;
    } else {
      // Insert placeholder
      newText =
        val.substring(0, start) +
        prefix +
        defaultPlaceholder +
        suffix +
        val.substring(end);
      newCursorStart = start + prefixLen;
      newCursorEnd = start + prefixLen + defaultPlaceholder.length;
    }

    setText(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorStart, newCursorEnd);
    }, 0);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    textarea: HTMLTextAreaElement | null,
    setText: (val: string) => void
  ) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      e.preventDefault();
      applyFormatting(textarea, setText, "bold");
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "i") {
      e.preventDefault();
      applyFormatting(textarea, setText, "italic");
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "u") {
      e.preventDefault();
      applyFormatting(textarea, setText, "underline");
    } else if ((e.ctrlKey || e.metaKey) && (e.shiftKey || e.altKey) && e.key.toLowerCase() === "x") {
      e.preventDefault();
      applyFormatting(textarea, setText, "strikethrough");
    }
  };

  const processImageFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      showFeedback.error("Please upload a valid image file (PNG, JPG, WebP, GIF)");
      return;
    }

    const maxFileSizeMb = Number(import.meta.env.VITE_MAX_FILE_SIZE_MB) || 5;
    if (file.size > maxFileSizeMb * 1024 * 1024) {
      showFeedback.error(`Image file size must be less than ${maxFileSizeMb}MB`);
      return;
    }

    try {
      setIsUploading(true);
      const base64 = await fileToBase64(file);
      if (setImageUrl) {
        setImageUrl(base64);
      }

      const uploadedUrl = await uploadQuestionImage(file, file.name);
      if (setImageUrl) {
        setImageUrl(uploadedUrl);
      }
      showFeedback.success("Question prompt image uploaded successfully!");
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to upload image.";
      showFeedback.error(errorMsg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (setImageUrl) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!setImageUrl) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleRemoveImage = () => {
    if (setImageUrl) {
      setImageUrl("");
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* 1. Header label: Question */}
      <div className="flex items-center justify-between">
        <label
          htmlFor="question-stem-textarea"
          className="text-sm font-semibold text-foreground tracking-tight select-none"
        >
          Question
        </label>
        {editorMode === "write" && (
          <span className="text-[11px] text-muted-foreground hidden sm:inline">
            Shortcuts: <kbd className="px-1 py-0.5 rounded bg-muted text-[10px] font-mono">Ctrl+B</kbd> bold, <kbd className="px-1 py-0.5 rounded bg-muted text-[10px] font-mono">Ctrl+I</kbd> italic, <kbd className="px-1 py-0.5 rounded bg-muted text-[10px] font-mono">Ctrl+U</kbd> underline
          </span>
        )}
      </div>

      {/* Hidden file input for Image icon in toolbar */}
      {setImageUrl && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      )}

      {/* 2. Unified Question Editor Container matching attached photo */}
      <div
        className="rounded-md border border-border bg-card overflow-hidden focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/10 transition-colors shadow-2xs"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Top Toolbar Strip */}
        <div className="bg-slate-50 dark:bg-muted/40 border-b border-border/80 px-2 py-1 flex items-center gap-0.5 flex-wrap">
          {/* Bold */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "bold")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted font-bold cursor-pointer flex items-center justify-center transition-colors"
            title="Bold (Ctrl+B)"
            aria-label="Bold text"
          >
            <Bold size={13} className="stroke-[2.5]" />
          </button>

          {/* Italic */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "italic")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted italic cursor-pointer flex items-center justify-center transition-colors"
            title="Italic (Ctrl+I)"
            aria-label="Italic text"
          >
            <Italic size={13} className="stroke-[2.5]" />
          </button>

          {/* Underline */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "underline")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
            title="Underline (Ctrl+U)"
            aria-label="Underline text"
          >
            <Underline size={13} className="stroke-[2.2]" />
          </button>

          {/* Strikethrough */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "strikethrough")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
            title="Strikethrough (Ctrl+Shift+X)"
            aria-label="Strikethrough text"
          >
            <Strikethrough size={13} className="stroke-[2.2]" />
          </button>

          {/* Highlight */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "highlight")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
            title="Highlight (==text==)"
            aria-label="Highlight text"
          >
            <Highlighter size={13} className="stroke-[2.2]" />
          </button>

          {/* Divider */}
          <div className="h-4 w-px bg-border/80 mx-1 shrink-0" />

          {/* Bullet List */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "bullet")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
            title="Bullet list"
            aria-label="Bullet list"
          >
            <List size={13} className="stroke-[2.2]" />
          </button>

          {/* Numbered List */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "numbered")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
            title="Numbered list"
            aria-label="Numbered list"
          >
            <ListOrdered size={13} className="stroke-[2.2]" />
          </button>

          {/* Divider */}
          <div className="h-4 w-px bg-border/80 mx-1 shrink-0" />

          {/* Subscript x₂ */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "subscript")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
            title="Subscript (e.g. H₂O)"
            aria-label="Subscript"
          >
            <Subscript size={13} className="stroke-[2.2]" />
          </button>

          {/* Superscript x² */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "superscript")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
            title="Superscript (e.g. Ca²⁺)"
            aria-label="Superscript"
          >
            <Superscript size={13} className="stroke-[2.2]" />
          </button>

          {/* Divider */}
          <div className="h-4 w-px bg-border/80 mx-1 shrink-0" />

          {/* Link */}
          <button
            type="button"
            onClick={() => applyFormatting(textareaRef.current, setQuestionWording, "link")}
            className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
            title="Insert link [title](url)"
            aria-label="Insert link"
          >
            <LinkIcon size={13} className="stroke-[2.2]" />
          </button>

          {/* Attach Image */}
          {setImageUrl && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="size-7 p-0 rounded-md text-slate-700 dark:text-muted-foreground hover:text-primary hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
              title="Attach diagram or formula image"
              aria-label="Attach image"
            >
              {isUploading ? (
                <Loader2 size={13} className="animate-spin text-primary" />
              ) : (
                <ImageIcon size={13} className="stroke-[2.2]" />
              )}
            </button>
          )}

          {/* Right side: Write vs Preview toggle */}
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setEditorMode(editorMode === "write" ? "preview" : "write")}
              className={`h-6 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                editorMode === "preview"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-slate-200/60 dark:hover:bg-muted"
              }`}
              title={editorMode === "write" ? "Preview student view" : "Back to edit"}
            >
              {editorMode === "write" ? (
                <>
                  <Eye size={12} />
                  <span className="hidden sm:inline">Preview</span>
                </>
              ) : (
                <>
                  <PenLine size={12} />
                  <span className="hidden sm:inline">Write</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Content Typing Area */}
        {editorMode === "write" ? (
          <div className="relative">
            <Textarea
              ref={textareaRef}
              id="question-stem-textarea"
              rows={3}
              placeholder={placeholder}
              value={questionWording}
              onChange={(e) => setQuestionWording(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, textareaRef.current, setQuestionWording)}
              className="w-full p-3.5 text-sm bg-transparent border-0 focus-visible:ring-0 focus:outline-none text-foreground placeholder:text-muted-foreground resize-y leading-relaxed min-h-[96px] shadow-none"
            />

            {isDragOver && (
              <div className="absolute inset-0 bg-primary/10 backdrop-blur-xs rounded-b-xl border-2 border-dashed border-primary flex items-center justify-center pointer-events-none">
                <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                  <UploadCloud size={16} />
                  Drop image to attach to question
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="min-h-[96px] p-4 text-foreground text-sm leading-relaxed whitespace-pre-wrap break-words bg-muted/15 flex flex-col justify-center">
            {questionWording.trim() ? (
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  Student Assessment View:
                </span>
                <div className="pl-3 border-l-2 border-primary/50 text-foreground font-medium text-sm">
                  <FormattedText text={questionWording} />
                </div>
              </div>
            ) : (
              <span className="text-muted-foreground italic text-xs">
                Nothing to preview yet. Switch to Write mode and type your question prompt.
              </span>
            )}
          </div>
        )}

        {/* Attached Image Preview inside question box */}
        {imageUrl && (
          <div className="p-2.5 px-3 border-t border-border/70 bg-muted/20 flex items-center justify-between gap-3 animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                onClick={() => setIsZoomOpen(true)}
                className="relative h-10 w-14 rounded border border-border bg-black/20 shrink-0 flex items-center justify-center cursor-pointer group hover:border-primary transition-colors overflow-hidden"
                title="Click to zoom image"
              >
                <img
                  src={imageUrl}
                  alt="Question Attachment"
                  className="h-full w-full object-contain"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <Maximize2 size={12} />
                </div>
              </div>
              <div className="min-w-0">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1 truncate">
                  <ImageIcon size={12} className="text-primary shrink-0" />
                  Image Attached
                </span>
                <span className="text-[10px] text-muted-foreground truncate block">
                  Rendered alongside question in assessments
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsZoomOpen(true)}
                className="h-6 px-2 text-[10px] font-semibold rounded cursor-pointer border-border hover:bg-muted"
              >
                Zoom
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="h-6 px-2 text-[10px] font-semibold rounded cursor-pointer border-border hover:bg-muted"
              >
                Change
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemoveImage}
                className="h-6 px-1.5 text-[10px] font-semibold text-destructive hover:bg-destructive/10 rounded cursor-pointer flex items-center gap-0.5"
              >
                <X size={11} />
                Remove
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Description / Rationale Input Box directly below Question Box (matching attached photo) */}
      {setFeedback && (
        <div className="rounded-md border border-border bg-card overflow-hidden focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/10 transition-colors shadow-2xs">
          {/* Subtle formatting tools visible on focus or when rationale has content */}
          {(isFeedbackFocused || feedback.length > 0 || feedbackMode === "preview") && (
            <div className="bg-slate-50 dark:bg-muted/40 border-b border-border/80 px-2.5 py-1 flex items-center justify-between text-xs text-muted-foreground animate-in fade-in duration-150">
              <span className="text-[11px] font-semibold text-foreground/80 flex items-center gap-1">
                Rationale / Diagnostic Feedback (Optional)
              </span>

              <div className="flex items-center gap-1">
                {feedbackMode === "write" && (
                  <div className="flex items-center gap-0.5 mr-1">
                    <button
                      type="button"
                      onClick={() => applyFormatting(feedbackRef.current, setFeedback, "bold")}
                      className="size-6 p-0 rounded text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted font-bold cursor-pointer flex items-center justify-center transition-colors"
                      title="Bold (Ctrl+B)"
                    >
                      <Bold size={11} className="stroke-[2.5]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting(feedbackRef.current, setFeedback, "italic")}
                      className="size-6 p-0 rounded text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted italic cursor-pointer flex items-center justify-center transition-colors"
                      title="Italic (Ctrl+I)"
                    >
                      <Italic size={11} className="stroke-[2.5]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormatting(feedbackRef.current, setFeedback, "underline")}
                      className="size-6 p-0 rounded text-slate-700 dark:text-muted-foreground hover:text-foreground hover:bg-slate-200/80 dark:hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                      title="Underline (Ctrl+U)"
                    >
                      <Underline size={11} className="stroke-[2.2]" />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setFeedbackMode(feedbackMode === "write" ? "preview" : "write")}
                  className="h-5 px-1.5 text-[10px] font-semibold rounded transition-colors cursor-pointer flex items-center gap-1 hover:bg-slate-200/80 dark:hover:bg-muted text-muted-foreground hover:text-foreground"
                >
                  {feedbackMode === "write" ? (
                    <>
                      <Eye size={10} />
                      <span>Preview</span>
                    </>
                  ) : (
                    <>
                      <PenLine size={10} />
                      <span>Edit</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {feedbackMode === "write" ? (
            <Textarea
              ref={feedbackRef}
              id="question-rationale-textarea"
              rows={2}
              placeholder={feedbackPlaceholder}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              onFocus={() => setIsFeedbackFocused(true)}
              onBlur={() => setIsFeedbackFocused(false)}
              onKeyDown={(e) => handleKeyDown(e, feedbackRef.current, setFeedback)}
              className="w-full p-3 text-sm bg-transparent border-0 focus-visible:ring-0 focus:outline-none placeholder:text-muted-foreground resize-y min-h-[58px] text-foreground leading-relaxed font-normal shadow-none"
            />
          ) : (
            <div className="min-h-[58px] p-3 text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words bg-muted/15 flex flex-col justify-center">
              {feedback.trim() ? (
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Learner Rationale Preview:
                  </span>
                  <div className="pl-2 border-l-2 border-primary/50 text-foreground font-medium text-xs sm:text-sm">
                    <FormattedText text={feedback} />
                  </div>
                </div>
              ) : (
                <span className="text-muted-foreground italic text-xs">
                  No rationale entered yet.
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Zoom Lightbox Dialog */}
      <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
        <DialogContent className="max-w-2xl bg-card border border-border rounded-md p-4 text-foreground">
          <DialogHeader className="pb-2 border-b border-border">
            <DialogTitle className="text-sm font-bold flex items-center gap-2">
              <ImageIcon size={16} className="text-primary" />
              Question Image Preview
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-2 max-h-[70vh] overflow-hidden bg-black/10 rounded-md border border-border">
            <img
              src={imageUrl}
              alt="Question Large Preview"
              className="max-h-[65vh] w-auto max-w-full object-contain rounded"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default QuestionInput;
