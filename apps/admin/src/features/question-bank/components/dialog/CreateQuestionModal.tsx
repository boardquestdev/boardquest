import React, { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Disc,
  CheckSquare2,
  Image as ImageIcon,
  ChevronDownSquare,
  TextCursorInput,
  GripVertical,
  Plus,
  X,
  Check,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  Baseline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Subscript,
  Superscript,
  Link as LinkIcon,
  Eye,
  PenLine,
  Maximize2,
  Loader2,
} from "lucide-react";
import { useCategories } from "@/features/question-bank/api/useCategories";
import { useTopics } from "@/features/question-bank/api/useTopics";
import { useCreateQuestion } from "@/features/question-bank/api/useSaveQuestion";
import {
  uploadQuestionImage,
  fileToBase64,
} from "@/features/question-bank/services/questionImageUploadService";
import { showFeedback } from "@/components/modal";
import { FormattedText } from "@/features/question-bank/components/FormattedText";
import {
  Sortable,
  SortableItem,
  SortableItemHandle,
} from "@/components/reui/sortable";

export type ModalQuestionType =
  | "RADIO"
  | "CHECKBOX"
  | "IMAGE"
  | "DROPDOWN"
  | "TEXT_INPUT";

interface OptionItem {
  id: string;
  text: string;
  imageUrl?: string;
  isCorrect: boolean;
}

interface CreateQuestionModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultCategoryId?: string;
  defaultCategoryName?: string;
  onQuestionCreated?: () => void;
}

const QUESTION_TYPE_CONFIGS: {
  type: ModalQuestionType;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    type: "RADIO",
    title: "Radio Button",
    subtitle: "(Single Choice)",
    icon: Disc,
  },
  {
    type: "CHECKBOX",
    title: "Check Box",
    subtitle: "(Multiple Choice)",
    icon: CheckSquare2,
  },
  {
    type: "IMAGE",
    title: "Image",
    subtitle: "(Single Choice)",
    icon: ImageIcon,
  },
  {
    type: "DROPDOWN",
    title: "Drop Down",
    subtitle: "(Single Choice)",
    icon: ChevronDownSquare,
  },
  {
    type: "TEXT_INPUT",
    title: "Text Input",
    subtitle: "(Input Correct Text)",
    icon: TextCursorInput,
  },
];

let optionCounter = 10;
const getUniqueOptionId = () => `opt-${++optionCounter}`;

const INITIAL_DEFAULT_OPTIONS: OptionItem[] = [
  { id: "opt-1", text: "Limestone deposits", isCorrect: false },
  { id: "opt-2", text: "Oceanic coral reefs", isCorrect: true },
  { id: "opt-3", text: "Volcanic ash", isCorrect: false },
];

export default function CreateQuestionModal({
  isOpen,
  onOpenChange,
  defaultCategoryId,
  defaultCategoryName,
  onQuestionCreated,
}: CreateQuestionModalProps) {
  // Queries & Mutations
  const { data: categories = [], isLoading: isCategoriesLoading } = useCategories();
  const createQuestionMutation = useCreateQuestion();

  // Form State
  const [questionType, setQuestionType] = useState<ModalQuestionType>("RADIO");
  const [difficulty, setDifficulty] = useState<string>("MEDIUM");
  const [topic, setTopic] = useState<string>("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    defaultCategoryId || ""
  );
  const [questionText, setQuestionText] = useState("");
  const [description, setDescription] = useState("");
  const [promptImageUrl, setPromptImageUrl] = useState("");
  const [isPromptUploading, setIsPromptUploading] = useState(false);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Options State
  const [options, setOptions] = useState<OptionItem[]>(INITIAL_DEFAULT_OPTIONS);
  const [textCorrectAnswer, setTextCorrectAnswer] = useState("");

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const promptFileInputRef = useRef<HTMLInputElement>(null);
  const optionFileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Category & Topics
  const { data: topics = [], isLoading: isTopicsLoading } = useTopics(selectedCategoryId);

  // Default topic when topics load
  useEffect(() => {
    if (topics.length > 0 && (!topic || topic === "General")) {
      setTopic(topics[0].name);
    } else if (topics.length === 0 && !topic) {
      setTopic("General");
    }
  }, [topics, topic]);

  // Set initial default category if changed or loaded
  useEffect(() => {
    if (defaultCategoryId) {
      setSelectedCategoryId(defaultCategoryId);
    } else if (categories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [defaultCategoryId, categories, selectedCategoryId]);

  // Reset form when modal opens fresh
  useEffect(() => {
    if (isOpen) {
      if (defaultCategoryId) {
        setSelectedCategoryId(defaultCategoryId);
      }
    }
  }, [isOpen, defaultCategoryId]);

  const resetFormFields = () => {
    setQuestionText("");
    setDescription("");
    setPromptImageUrl("");
    setTextCorrectAnswer("");
    setDifficulty("MEDIUM");
    setTopic(topics[0]?.name || "General");
    setOptions([
      { id: getUniqueOptionId(), text: "", isCorrect: true },
      { id: getUniqueOptionId(), text: "", isCorrect: false },
      { id: getUniqueOptionId(), text: "", isCorrect: false },
    ]);
  };

  // Option Handlers (ID-based for Sortable stability)
  const handleOptionTextChange = (id: string, val: string) => {
    setOptions((prev) =>
      prev.map((opt) => (opt.id === id ? { ...opt, text: val } : opt))
    );
  };

  const handleOptionCorrectToggle = (id: string, checked: boolean) => {
    setOptions((prev) => {
      if (questionType === "CHECKBOX") {
        return prev.map((opt) =>
          opt.id === id ? { ...opt, isCorrect: checked } : opt
        );
      } else {
        return prev.map((opt) => ({
          ...opt,
          isCorrect: opt.id === id ? checked : false,
        }));
      }
    });
  };

  const handleAddOption = () => {
    setOptions((prev) => [
      ...prev,
      {
        id: getUniqueOptionId(),
        text: "",
        isCorrect: false,
      },
    ]);
  };

  const handleRemoveOption = (id: string) => {
    if (options.length <= 2) return;
    setOptions((prev) => {
      const updated = prev.filter((opt) => opt.id !== id);
      const hasCorrect = updated.some((o) => o.isCorrect);
      if (!hasCorrect && updated.length > 0) {
        updated[0].isCorrect = true;
      }
      return updated;
    });
  };

  // Option Image Handlers
  const handleOptionImageUpload = async (id: string, file: File) => {
    if (!file.type.startsWith("image/")) {
      showFeedback.error("Please select a valid image file.");
      return;
    }
    try {
      const base64 = await fileToBase64(file);
      setOptions((prev) =>
        prev.map((opt) => (opt.id === id ? { ...opt, imageUrl: base64 } : opt))
      );
      const uploadedUrl = await uploadQuestionImage(file, file.name);
      setOptions((prev) =>
        prev.map((opt) => (opt.id === id ? { ...opt, imageUrl: uploadedUrl } : opt))
      );
    } catch {
      showFeedback.error("Failed to upload option image.");
    }
  };

  // Prompt Image Upload
  const handlePromptImageUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      showFeedback.error("Please upload a valid image file.");
      return;
    }
    try {
      setIsPromptUploading(true);
      const base64 = await fileToBase64(file);
      setPromptImageUrl(base64);
      const uploadedUrl = await uploadQuestionImage(file, file.name);
      setPromptImageUrl(uploadedUrl);
      showFeedback.success("Question prompt image uploaded.");
    } catch {
      showFeedback.error("Failed to upload prompt image.");
    } finally {
      setIsPromptUploading(false);
    }
  };

  // Formatting actions
  const applyFormatting = (prefix: string, suffix: string, defaultText: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;
    const val = textarea.value;
    const selected = val.substring(start, end);

    let newText: string;
    let newCursorStart = start;
    let newCursorEnd = end;

    if (selected.length > 0) {
      newText = val.substring(0, start) + prefix + selected + suffix + val.substring(end);
      newCursorStart = start + prefix.length;
      newCursorEnd = end + prefix.length;
    } else {
      newText =
        val.substring(0, start) + prefix + defaultText + suffix + val.substring(end);
      newCursorStart = start + prefix.length;
      newCursorEnd = start + prefix.length + defaultText.length;
    }

    setQuestionText(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorStart, newCursorEnd);
    }, 0);
  };

  // Save / Submit logic
  const handleSaveQuestion = async (keepOpen: boolean) => {
    if (!questionText.trim()) {
      showFeedback.warning("Question text cannot be empty.");
      return;
    }

    if (!selectedCategoryId) {
      showFeedback.warning("Please assign a subject category.");
      return;
    }

    let computedCorrectAnswer = "";
    let finalChoices: string[] = [];
    let finalChoiceImages: string[] = [];

    if (questionType === "TEXT_INPUT") {
      if (!textCorrectAnswer.trim()) {
        showFeedback.warning("Please enter the correct text answer.");
        return;
      }
      computedCorrectAnswer = textCorrectAnswer.trim();
      finalChoices = [];
    } else {
      const validOptions = options.map((opt, i) => {
        const text = opt.text.trim();
        if (!text && opt.imageUrl) {
          return { ...opt, text: `Option ${String.fromCharCode(65 + i)}` };
        }
        return opt;
      });

      const nonEmptyTexts = validOptions.filter((o) => o.text.trim().length > 0);
      if (nonEmptyTexts.length < 2) {
        showFeedback.warning("Please provide at least 2 options.");
        return;
      }

      finalChoices = validOptions.map((o) => o.text.trim());
      finalChoiceImages = validOptions.map((o) => o.imageUrl || "");

      const correctOptions = validOptions.filter((o) => o.isCorrect);
      if (correctOptions.length === 0) {
        showFeedback.warning("Please mark at least one option as correct.");
        return;
      }

      if (questionType === "CHECKBOX") {
        computedCorrectAnswer = correctOptions.map((o) => o.text.trim()).join(", ");
      } else {
        computedCorrectAnswer = correctOptions[0].text.trim();
      }
    }

    const resolvedTopic =
      topic.trim() || (topics.length > 0 ? topics[0].name : defaultCategoryName || "General");

    const resolvedDifficulty = difficulty || "MEDIUM";

    const payload = {
      question: questionText.trim(),
      imageUrl: promptImageUrl.trim() || undefined,
      type: questionType === "TEXT_INPUT" ? "SHORT_ANSWER" : "MCQ",
      categoryId: selectedCategoryId,
      topic: resolvedTopic,
      difficulty: resolvedDifficulty,
      cognitiveLevel: resolvedDifficulty === "HARD" ? "HOTS" : "LOTS",
      correctAnswer: computedCorrectAnswer,
      choices: finalChoices,
      choiceImages: finalChoiceImages,
      isCaseStudy: false,
      feedback: description.trim(),
    };

    try {
      await createQuestionMutation.mutateAsync(payload);
      onQuestionCreated?.();

      if (keepOpen) {
        resetFormFields();
      } else {
        onOpenChange(false);
      }
    } catch {
      // Handled by mutation toast
    }
  };

  const isSubmitting = createQuestionMutation.isPending;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="w-[96vw] max-w-5xl sm:max-w-5xl lg:max-w-6xl max-h-[92vh] flex flex-col p-0 gap-0 overflow-hidden font-sans border-border bg-card shadow-2xl rounded-md">
          {/* Header */}
          <DialogHeader className="px-6 pt-5 pb-4 border-b border-border/70 flex flex-row items-center justify-between shrink-0">
            <DialogTitle className="text-lg font-bold text-foreground tracking-tight">
              Create New Question
            </DialogTitle>
          </DialogHeader>

          {/* Scrollable Form Body */}
          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-5">
            {/* Top Row: Question Type (Left) & Meta Fields (Right) */}
            <div className="flex flex-col lg:flex-row gap-6 items-start justify-between">
              {/* Question Type Selection */}
              <div className="flex-1 w-full space-y-2">
                <Label className="text-xs font-semibold text-foreground">
                  Question Type
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {QUESTION_TYPE_CONFIGS.map((cfg) => {
                    const isSelected = questionType === cfg.type;
                    const IconComp = cfg.icon;
                    return (
                      <div
                        key={cfg.type}
                        onClick={() => setQuestionType(cfg.type)}
                        className={`relative flex flex-col items-center justify-center py-4 px-2 text-center rounded-md border transition-colors cursor-pointer select-none min-h-[104px] ${
                          isSelected
                            ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                            : "border-border bg-card hover:bg-muted/40 hover:border-border/80"
                        }`}
                      >
                        {/* Top-Right Indicator Circle */}
                        <div
                          className={`absolute top-2.5 right-2.5 size-4 rounded-full border flex items-center justify-center transition-colors ${
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-muted-foreground/30"
                          }`}
                        >
                          {isSelected && <Check className="size-2.5 stroke-[3]" />}
                        </div>

                        {/* Card Icon */}
                        <IconComp
                          className={`size-6 mb-2 transition-colors ${
                            isSelected ? "text-primary" : "text-muted-foreground"
                          }`}
                        />

                        {/* Labels */}
                        <span className="text-xs font-semibold text-foreground leading-tight text-center">
                          {cfg.title}
                        </span>
                        <span className="text-[10px] text-muted-foreground leading-tight mt-1 text-center">
                          {cfg.subtitle}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Side: Assign Category, Topic & Difficulty */}
              <div className="w-full lg:w-80 flex flex-col gap-2.5 shrink-0">
                {/* Assign Category */}
                <div className="space-y-1">
                  <Label htmlFor="assign-category-select" className="text-xs font-semibold text-foreground">
                    Assign Category
                  </Label>
                  <Select
                    value={selectedCategoryId}
                    onValueChange={(val) => {
                      setSelectedCategoryId(val);
                      setTopic("");
                    }}
                    disabled={isCategoriesLoading}
                  >
                    <SelectTrigger id="assign-category-select" className="h-9 w-full rounded-md bg-background border-input text-xs">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent className="rounded-md">
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id} className="text-xs">
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Topic & Difficulty Side-by-Side */}
                <div className="grid grid-cols-2 gap-2">
                  {/* Topic */}
                  <div className="space-y-1">
                    <Label htmlFor="assign-topic-select" className="text-xs font-semibold text-foreground">
                      Topic
                    </Label>
                    <Select
                      value={topic || (topics[0]?.name ?? "General")}
                      onValueChange={setTopic}
                      disabled={isTopicsLoading}
                    >
                      <SelectTrigger id="assign-topic-select" className="h-9 w-full rounded-md bg-background border-input text-xs">
                        <SelectValue placeholder="Select Topic" />
                      </SelectTrigger>
                      <SelectContent className="rounded-md">
                        {topics.length > 0 ? (
                          topics.map((t) => (
                            <SelectItem key={t.id} value={t.name} className="text-xs">
                              {t.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="General" className="text-xs">
                            General
                          </SelectItem>
                        )}
                        {topics.length > 0 && !topics.some((t) => t.name === "General") && (
                          <SelectItem value="General" className="text-xs">
                            General
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Difficulty */}
                  <div className="space-y-1">
                    <Label htmlFor="difficulty-select" className="text-xs font-semibold text-foreground">
                      Difficulty
                    </Label>
                    <Select
                      value={difficulty}
                      onValueChange={setDifficulty}
                    >
                      <SelectTrigger id="difficulty-select" className="h-9 w-full rounded-md bg-background border-input text-xs">
                        <SelectValue placeholder="Select Difficulty" />
                      </SelectTrigger>
                      <SelectContent className="rounded-md">
                        <SelectItem value="EASY" className="text-xs">
                          Easy
                        </SelectItem>
                        <SelectItem value="MEDIUM" className="text-xs">
                          Medium
                        </SelectItem>
                        <SelectItem value="HARD" className="text-xs">
                          Hard
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            {/* Question Stem Section */}
            <div className="space-y-1.5">
              <Label htmlFor="question-text-editor" className="text-xs font-semibold text-foreground">
                Question
              </Label>
              <div className="rounded-md border border-border bg-card overflow-hidden focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/10 transition-colors shadow-2xs">
                {/* Toolbar */}
                <div className="bg-muted/40 border-b border-border/80 px-2.5 py-1.5 flex flex-wrap items-center gap-0.5 text-muted-foreground select-none">
                  <button
                    type="button"
                    onClick={() => applyFormatting("**", "**", "bold text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Bold"
                  >
                    <Bold size={13} className="stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("*", "*", "italic text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Italic"
                  >
                    <Italic size={13} className="stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("<u>", "</u>", "underlined text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Underline"
                  >
                    <Underline size={13} className="stroke-[2.2]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("~~", "~~", "strikethrough text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Strikethrough"
                  >
                    <Strikethrough size={13} className="stroke-[2.2]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("<span style='color: #dc2626;'>", "</span>", "colored text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Text Color"
                  >
                    <Baseline size={13} className="stroke-[2.2]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("==", "==", "highlighted text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Highlight"
                  >
                    <Highlighter size={13} className="stroke-[2.2]" />
                  </button>

                  <div className="h-4 w-px bg-border mx-1 shrink-0" />

                  {/* Alignment options */}
                  <button
                    type="button"
                    onClick={() => applyFormatting("<p align='left'>", "</p>", "left text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Align Left"
                  >
                    <AlignLeft size={13} className="stroke-[2.2]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("<p align='center'>", "</p>", "centered text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Align Center"
                  >
                    <AlignCenter size={13} className="stroke-[2.2]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("<p align='right'>", "</p>", "right text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Align Right"
                  >
                    <AlignRight size={13} className="stroke-[2.2]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("<p align='justify'>", "</p>", "justified text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Align Justify"
                  >
                    <AlignJustify size={13} className="stroke-[2.2]" />
                  </button>

                  <div className="h-4 w-px bg-border mx-1 shrink-0" />

                  <button
                    type="button"
                    onClick={() => applyFormatting("- ", "", "bullet item")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Bullet List"
                  >
                    <List size={13} className="stroke-[2.2]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("1. ", "", "numbered item")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Numbered List"
                  >
                    <ListOrdered size={13} className="stroke-[2.2]" />
                  </button>

                  <div className="h-4 w-px bg-border mx-1 shrink-0" />

                  <button
                    type="button"
                    onClick={() => applyFormatting("<sub>", "</sub>", "subscript")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Subscript"
                  >
                    <Subscript size={13} className="stroke-[2.2]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFormatting("<sup>", "</sup>", "superscript")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Superscript"
                  >
                    <Superscript size={13} className="stroke-[2.2]" />
                  </button>

                  <div className="h-4 w-px bg-border mx-1 shrink-0" />

                  <button
                    type="button"
                    onClick={() => applyFormatting("[", "](https://)", "link text")}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Insert Link"
                  >
                    <LinkIcon size={13} className="stroke-[2.2]" />
                  </button>

                  {/* Attach Image */}
                  <button
                    type="button"
                    onClick={() => promptFileInputRef.current?.click()}
                    disabled={isPromptUploading}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-primary hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Attach Diagram or Image"
                  >
                    {isPromptUploading ? (
                      <Loader2 size={13} className="animate-spin text-primary" />
                    ) : (
                      <ImageIcon size={13} className="stroke-[2.2]" />
                    )}
                  </button>

                  {/* Mode Toggle */}
                  <div className="ml-auto flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditorMode(editorMode === "write" ? "preview" : "write")}
                      className={`h-6 px-2.5 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                        editorMode === "preview"
                          ? "bg-primary text-primary-foreground shadow-2xs"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      {editorMode === "write" ? (
                        <>
                          <Eye size={12} />
                          <span>Preview</span>
                        </>
                      ) : (
                        <>
                          <PenLine size={12} />
                          <span>Write</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <input
                  ref={promptFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePromptImageUpload(file);
                    e.target.value = "";
                  }}
                />

                {/* Editor Content */}
                {editorMode === "write" ? (
                  <Textarea
                    ref={textareaRef}
                    id="question-text-editor"
                    rows={4}
                    placeholder="What is the primary source of coral calcium?"
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    className="w-full p-3.5 text-sm bg-transparent border-0 focus-visible:ring-0 focus:outline-none text-foreground placeholder:text-muted-foreground resize-y leading-relaxed min-h-[108px] shadow-none"
                  />
                ) : (
                  <div className="min-h-[108px] p-4 text-foreground text-sm leading-relaxed whitespace-pre-wrap break-words bg-muted/15 flex flex-col justify-center">
                    {questionText.trim() ? (
                      <div className="pl-3 border-l-2 border-primary/50 text-foreground font-medium text-sm">
                        <FormattedText text={questionText} />
                      </div>
                    ) : (
                      <span className="text-muted-foreground italic text-xs">
                        Nothing to preview yet. Switch back to Write mode and enter question text.
                      </span>
                    )}
                  </div>
                )}

                {/* Attached Prompt Image Preview */}
                {promptImageUrl && (
                  <div className="p-2.5 px-3 border-t border-border/70 bg-muted/20 flex items-center justify-between gap-3 animate-in fade-in duration-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        onClick={() => setIsZoomOpen(true)}
                        className="relative h-10 w-14 rounded-md border border-border bg-black/20 shrink-0 flex items-center justify-center cursor-pointer group hover:border-primary transition-colors overflow-hidden"
                      >
                        <img
                          src={promptImageUrl}
                          alt="Prompt Attachment"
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
                          Visible alongside question prompt
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => setIsZoomOpen(true)}
                        className="h-6 px-2 text-[10px] rounded-md"
                      >
                        Zoom
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => setPromptImageUrl("")}
                        className="h-6 px-1.5 text-[10px] text-destructive hover:bg-destructive/10 rounded-md"
                      >
                        <X size={11} className="mr-0.5" />
                        Remove
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Description (Optional) */}
            <div className="space-y-1.5">
              <div className="rounded-md border border-border bg-card p-0 overflow-hidden focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/10 transition-colors shadow-2xs">
                <Input
                  id="question-description-input"
                  placeholder="Description (Optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-transparent border-0 focus-visible:ring-0 focus:outline-none text-foreground placeholder:text-muted-foreground shadow-none h-10"
                />
              </div>
            </div>

            {/* Options Section */}
            <div className="space-y-3">
              <Label className="text-xs font-semibold text-foreground">
                Options
              </Label>

              {questionType === "TEXT_INPUT" ? (
                /* Text Input View */
                <div className="rounded-md border border-border bg-card p-4 space-y-2">
                  <span className="text-xs text-muted-foreground block">
                    Define the correct expected text answer that students must input:
                  </span>
                  <Input
                    value={textCorrectAnswer}
                    onChange={(e) => setTextCorrectAnswer(e.target.value)}
                    placeholder="Enter correct text answer"
                    className="h-9 rounded-md bg-background border-input text-sm max-w-lg"
                  />
                </div>
              ) : (
                /* Choice Based Options List using ReUI Sortable */
                <div className="space-y-2.5">
                  <Sortable
                    value={options}
                    onValueChange={setOptions}
                    getItemValue={(item) => item.id}
                    className="space-y-2.5"
                  >
                    {options.map((option) => {
                      return (
                        <SortableItem
                          key={option.id}
                          value={option.id}
                          className="flex items-center gap-3 group bg-card transition-colors"
                        >
                          {/* ReUI Drag Handle */}
                          <SortableItemHandle className="p-1 rounded-md text-muted-foreground/40 group-hover:text-muted-foreground/80 hover:bg-muted/60 cursor-grab active:cursor-grabbing shrink-0 transition-colors">
                            <GripVertical className="size-4" />
                          </SortableItemHandle>

                          {/* Shape Indicator */}
                          {questionType === "CHECKBOX" ? (
                            <div className="size-4 rounded-[4px] border border-muted-foreground/40 flex items-center justify-center shrink-0" />
                          ) : (
                            <div className="size-4 rounded-full border border-muted-foreground/40 flex items-center justify-center shrink-0" />
                          )}

                          {/* Text Field */}
                          <Input
                            value={option.text}
                            onChange={(e) => handleOptionTextChange(option.id, e.target.value)}
                            placeholder="Option description"
                            className="flex-1 h-9 rounded-md bg-background border-input text-sm"
                          />

                          {/* If Image Type: Option Image Upload */}
                          {questionType === "IMAGE" && (
                            <>
                              <input
                                ref={(el) => {
                                  optionFileInputRefs.current[option.id] = el;
                                }}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleOptionImageUpload(option.id, file);
                                  e.target.value = "";
                                }}
                              />
                              {option.imageUrl ? (
                                <div className="relative size-9 rounded-md border border-border bg-muted overflow-hidden shrink-0 group/img">
                                  <img
                                    src={option.imageUrl}
                                    alt="Option thumbnail"
                                    className="size-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOptions((prev) =>
                                        prev.map((opt) =>
                                          opt.id === option.id ? { ...opt, imageUrl: undefined } : opt
                                        )
                                      )
                                    }
                                    className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 flex items-center justify-center text-white transition-opacity cursor-pointer"
                                    title="Remove option image"
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              ) : (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon-xs"
                                  onClick={() => optionFileInputRefs.current[option.id]?.click()}
                                  className="size-9 rounded-md border-border text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
                                  title="Attach option image"
                                >
                                  <ImageIcon size={14} />
                                </Button>
                              )}
                            </>
                          )}

                          {/* Correct Checkbox */}
                          <label className="flex items-center gap-1.5 text-xs text-foreground cursor-pointer select-none shrink-0 px-2.5 py-1.5 rounded-md hover:bg-muted/50 transition-colors">
                            <Checkbox
                              checked={option.isCorrect}
                              onCheckedChange={(checked) =>
                                handleOptionCorrectToggle(option.id, !!checked)
                              }
                              className="rounded-[4px]"
                            />
                            <span className="font-medium text-xs">Correct</span>
                          </label>

                          {/* Remove Option Button */}
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(option.id)}
                            disabled={options.length <= 2}
                            className="size-7 p-0 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:pointer-events-none transition-colors shrink-0"
                            title="Delete option"
                          >
                            <X size={15} />
                          </button>
                        </SortableItem>
                      );
                    })}
                  </Sortable>

                  {/* Add Option Button */}
                  <div className="pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddOption}
                      className="rounded-md text-xs font-semibold text-primary border-primary/20 hover:bg-primary/5 hover:border-primary/40 flex items-center gap-1.5 cursor-pointer h-7 px-3 shadow-2xs"
                    >
                      <Plus size={13} className="stroke-[2.5]" />
                      Add Option
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <DialogFooter className="px-6 py-3.5 border-t border-border/70 bg-muted/15 flex flex-row items-center justify-end gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="rounded-md font-semibold text-xs h-8 px-4 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={() => handleSaveQuestion(true)}
              className="rounded-md font-semibold text-xs h-8 px-4 bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 cursor-pointer shadow-2xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={13} className="animate-spin mr-1.5" />
                  Saving...
                </>
              ) : (
                "Save and Add Another"
              )}
            </Button>
            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={isSubmitting}
              onClick={() => handleSaveQuestion(false)}
              className="rounded-md font-semibold text-xs h-8 px-5 cursor-pointer shadow-2xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={13} className="animate-spin mr-1.5" />
                  Saving...
                </>
              ) : (
                "Save"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lightbox Dialog for Prompt Image Zoom */}
      <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
        <DialogContent className="max-w-2xl bg-card border border-border rounded-md p-4 text-foreground">
          <DialogHeader className="pb-2 border-b border-border">
            <DialogTitle className="text-sm font-bold flex items-center gap-2">
              <ImageIcon size={16} className="text-primary" />
              Prompt Image Preview
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-2 max-h-[70vh] overflow-hidden bg-black/10 rounded-md border border-border">
            <img
              src={promptImageUrl}
              alt="Prompt Large Preview"
              className="max-h-[65vh] w-auto max-w-full object-contain rounded-md"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
