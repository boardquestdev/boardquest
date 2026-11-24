import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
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
import {
  Disc,
  CheckSquare2,
  CheckCircle2,
  Image as ImageIcon,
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
  Subscript,
  Superscript,
  Link as LinkIcon,
  Maximize2,
  Loader2,
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/reui/badge";
import { QuestionCaseStudyToggle } from "@/features/question-bank/components/form/QuestionCaseStudyAndFeedbackSection";
import useRoleFlags from "@/hooks/useRoleFlags";
import { useCategories, useTopics } from "@/features/subjects";
import { useCreateQuestion, useUpdateQuestion } from "@/features/question-bank/api/useSaveQuestion";
import {
  uploadQuestionImage,
  fileToBase64,
} from "@/features/question-bank/services/questionImageUploadService";
import { showFeedback } from "@/components/modal";
import {
  Sortable,
  SortableItem,
  SortableItemHandle,
} from "@/components/reui/sortable";
import type { StagedQuestion } from "./add-questions-dialog/types";

export type ModalQuestionType = "MCQ" | "TRUE_FALSE" | "SHORT_ANSWER";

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
  defaultIsCaseStudy?: boolean;
  onQuestionCreated?: () => void;
  initialData?: StagedQuestion | any | null;
  onSaveStagedQuestion?: (question: StagedQuestion, keepOpen: boolean) => void;
}

const QUESTION_TYPE_CONFIGS: {
  type: ModalQuestionType;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    type: "MCQ",
    title: "Multiple Choice",
    subtitle: "(Multiple Options)",
    icon: CheckSquare2,
  },
  {
    type: "TRUE_FALSE",
    title: "True or False",
    subtitle: "(Binary Key)",
    icon: CheckCircle2,
  },
  {
    type: "SHORT_ANSWER",
    title: "Short Answer",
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

/**
 * Converts rich HTML from contentEditable editor into clean structured text
 */
function htmlToFormattedString(html: string): string {
  if (!html) return "";
  let text = html;
  text = text.replace(/<(?:strong|b)\b[^>]*>(.*?)<\/(?:strong|b)>/gi, "**$1**");
  text = text.replace(/<(?:em|i)\b[^>]*>(.*?)<\/(?:em|i)>/gi, "*$1*");
  text = text.replace(/<(?:strike|del|s)\b[^>]*>(.*?)<\/(?:strike|del|s)>/gi, "~~$1~~");
  text = text.replace(/<mark\b[^>]*>(.*?)<\/mark>/gi, "==$1==");
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = text.replace(/<\/div><div>/gi, "\n");
  text = text.replace(/<div>/gi, "\n");
  text = text.replace(/<\/div>/gi, "");
  text = text.replace(/<\/p><p>/gi, "\n\n");
  text = text.replace(/<p\b[^>]*>(.*?)<\/p>/gi, "$1\n");
  return text.trim();
}

/**
 * Converts structured formatted text into HTML for the contentEditable editor
 */
function formattedStringToHtml(text: string): string {
  if (!text) return "";
  let html = text;
  html = html.replace(/\*\*\*(.*?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+?)\*/g, "<em>$1</em>");
  html = html.replace(/~~(.*?)~~/g, "<del>$1</del>");
  html = html.replace(/==(.*?)==/g, "<mark>$1</mark>");
  html = html.replace(/\n/g, "<br>");
  return html;
}

export default function CreateQuestionModal({
  isOpen,
  onOpenChange,
  defaultCategoryId,
  defaultCategoryName,
  defaultIsCaseStudy = false,
  onQuestionCreated,
  initialData,
  onSaveStagedQuestion,
}: CreateQuestionModalProps) {
  // Role Flags
  const { isTeacher, isSubjectAssigned, handledCategories } = useRoleFlags();

  // Queries & Mutations
  const { data: rawCategories = [], isLoading: isCategoriesLoading } = useCategories();
  const createQuestionMutation = useCreateQuestion();
  const updateQuestionMutation = useUpdateQuestion();

  const categories = React.useMemo(() => {
    if (!isTeacher) return rawCategories;
    const filtered = rawCategories.filter(
      (cat) =>
        isSubjectAssigned(cat.id || (cat as any)._id) ||
        isSubjectAssigned(cat.name)
    );
    if (filtered.length > 0) return filtered;
    if (handledCategories && handledCategories.length > 0) {
      return handledCategories as any[];
    }
    if (rawCategories.length > 0) {
      return rawCategories;
    }
    return [];
  }, [isTeacher, rawCategories, isSubjectAssigned, handledCategories]);

  // Form State
  const [questionType, setQuestionType] = useState<ModalQuestionType>("MCQ");
  const [tfCorrect, setTfCorrect] = useState<"True" | "False">("True");
  const [difficulty, setDifficulty] = useState<string>("MEDIUM");
  const [topic, setTopic] = useState<string>("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    defaultCategoryId || ""
  );
  const [isCaseStudy, setIsCaseStudy] = useState(defaultIsCaseStudy);
  const [questionText, setQuestionText] = useState("");
  const [description, setDescription] = useState("");
  const [promptImageUrl, setPromptImageUrl] = useState("");
  const [isPromptUploading, setIsPromptUploading] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  // Live WYSIWYG ContentEditable State
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEditorEmpty, setIsEditorEmpty] = useState(true);

  // Options State
  const [options, setOptions] = useState<OptionItem[]>(INITIAL_DEFAULT_OPTIONS);
  const [textCorrectAnswer, setTextCorrectAnswer] = useState("");

  // Refs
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
    if (defaultCategoryId && (!isTeacher || isSubjectAssigned(defaultCategoryId))) {
      setSelectedCategoryId(defaultCategoryId);
    } else if (defaultCategoryName) {
      const matchByName = categories.find(
        (c) => c.name?.trim().toLowerCase() === defaultCategoryName.trim().toLowerCase()
      );
      if (matchByName && (!isTeacher || isSubjectAssigned(matchByName.id))) {
        setSelectedCategoryId(matchByName.id);
        return;
      }
    } else if (
      categories.length > 0 &&
      (!selectedCategoryId || !categories.some((c) => c.id === selectedCategoryId))
    ) {
      setSelectedCategoryId(categories[0].id);
    } else if (categories.length === 0) {
      setSelectedCategoryId("");
    }
  }, [
    defaultCategoryId,
    defaultCategoryName,
    categories,
    selectedCategoryId,
    isTeacher,
    isSubjectAssigned,
  ]);

  // Reset form when modal opens fresh or populate when editing
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        const rawType = initialData.type || initialData.questionType;
        let resolvedType: ModalQuestionType = "MCQ";
        if (rawType === "TRUE_FALSE") resolvedType = "TRUE_FALSE";
        else if (rawType === "SHORT_ANSWER" || rawType === "TEXT_INPUT") resolvedType = "SHORT_ANSWER";

        setQuestionType(resolvedType);
        if (resolvedType === "TRUE_FALSE") {
          setTfCorrect(initialData.correctAnswer?.trim().toLowerCase() === "false" ? "False" : "True");
        }
        setDifficulty(initialData.difficulty || "MEDIUM");
        setTopic(initialData.topic || "");
        setSelectedCategoryId(
          initialData.categoryId ||
            initialData.subjectId ||
            defaultCategoryId ||
            ""
        );
        setIsCaseStudy(Boolean(initialData.isCaseStudy));
        setQuestionText(initialData.question || "");
        setDescription(
          initialData.description ||
            initialData.feedback ||
            ""
        );
        setPromptImageUrl(initialData.imageUrl || "");
        setTextCorrectAnswer(
          initialData.textCorrectAnswer ||
            (resolvedType === "SHORT_ANSWER" ? initialData.correctAnswer : "")
        );
        if (editorRef.current) {
          editorRef.current.innerHTML = formattedStringToHtml(initialData.question || "");
        }
        setIsEditorEmpty(!initialData.question?.trim());

        if (initialData.options && initialData.options.length > 0) {
          setOptions(initialData.options);
        } else if (initialData.choices && initialData.choices.length > 0) {
          const normalizedAnswers = (initialData.correctAnswer || "")
            .split(",")
            .map((s: string) => s.trim().toLowerCase());

          const reconstructed: OptionItem[] = initialData.choices.map((c: string, i: number) => {
            const letter = String.fromCharCode(65 + i).toLowerCase();
            const isCorr =
              normalizedAnswers.includes(c.trim().toLowerCase()) ||
              normalizedAnswers.includes(letter);
            return {
              id: getUniqueOptionId(),
              text: c,
              imageUrl: initialData.choiceImages?.[i] || undefined,
              isCorrect: Boolean(isCorr),
            };
          });
          setOptions(reconstructed);
        }
      } else {
        if (defaultCategoryId) {
          setSelectedCategoryId(defaultCategoryId);
        }
        resetFormFields();
      }
    }
  }, [isOpen, initialData, defaultCategoryId, defaultIsCaseStudy]);

  // Sync WYSIWYG Editor content with questionText state
  useEffect(() => {
    if (editorRef.current) {
      const targetHtml = formattedStringToHtml(questionText);
      if (
        editorRef.current.innerHTML !== targetHtml &&
        !editorRef.current.contains(document.activeElement)
      ) {
        editorRef.current.innerHTML = targetHtml;
        setIsEditorEmpty(!editorRef.current.innerText.trim());
      }
    }
  }, [questionText, isOpen]);

  const handleEditorInput = useCallback(() => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    const plainText = editorRef.current.innerText || "";
    setIsEditorEmpty(!plainText.trim());
    setQuestionText(htmlToFormattedString(html));
  }, []);

  const executeCommand = useCallback((command: string, value: string | undefined = undefined) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    try {
      if (command === "highlight") {
        if (!document.execCommand("hiliteColor", false, "#fef08a")) {
          document.execCommand("backColor", false, "#fef08a");
        }
      } else {
        document.execCommand(command, false, value);
      }
    } catch {
      // Ignored
    }
    handleEditorInput();
  }, [handleEditorInput]);

  const resetFormFields = () => {
    setQuestionText("");
    setDescription("");
    setPromptImageUrl("");
    setTextCorrectAnswer("");
    setTfCorrect("True");
    setDifficulty("MEDIUM");
    setTopic(topics[0]?.name || "General");
    setIsCaseStudy(defaultIsCaseStudy ?? false);
    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }
    setIsEditorEmpty(true);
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
    setOptions((prev) =>
      prev.map((opt) =>
        opt.id === id ? { ...opt, isCorrect: checked } : opt
      )
    );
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

  // Save / Submit logic
  const handleSaveQuestion = async (keepOpen: boolean) => {
    const rawContent = editorRef.current?.innerText?.trim() || questionText.trim();
    if (!rawContent) {
      showFeedback.warning("Question text cannot be empty.");
      return;
    }

    if (!selectedCategoryId) {
      showFeedback.warning("Please assign a subject category.");
      return;
    }

    if (isTeacher && !isSubjectAssigned(selectedCategoryId)) {
      showFeedback.warning("Teachers can only create questions for subjects assigned to them.");
      return;
    }

    let computedCorrectAnswer = "";
    let finalChoices: string[] = [];
    let finalChoiceImages: string[] = [];

    if (questionType === "SHORT_ANSWER") {
      if (!textCorrectAnswer.trim()) {
        showFeedback.warning("Please enter the correct text answer.");
        return;
      }
      computedCorrectAnswer = textCorrectAnswer.trim();
      finalChoices = [];
      finalChoiceImages = [];
    } else if (questionType === "TRUE_FALSE") {
      computedCorrectAnswer = tfCorrect;
      finalChoices = ["True", "False"];
      finalChoiceImages = [];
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
        showFeedback.warning("Please provide at least 2 options for Multiple Choice.");
        return;
      }

      finalChoices = validOptions.map((o) => o.text.trim());
      finalChoiceImages = validOptions.map((o) => o.imageUrl || "");

      const correctOptions = validOptions.filter((o) => o.isCorrect);
      if (correctOptions.length === 0) {
        showFeedback.warning("Please mark at least one option as correct.");
        return;
      }

      if (correctOptions.length > 1) {
        computedCorrectAnswer = correctOptions.map((o) => o.text.trim()).join(", ");
      } else {
        computedCorrectAnswer = correctOptions[0].text.trim();
      }
    }

    const resolvedTopic =
      topic.trim() || (topics.length > 0 ? topics[0].name : defaultCategoryName || "General");

    const resolvedDifficulty = difficulty || "MEDIUM";

    if (onSaveStagedQuestion) {
      const stagedItem: StagedQuestion = {
        id: initialData?.id || `staged-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        question: questionText.trim() || rawContent,
        imageUrl: promptImageUrl.trim() || undefined,
        questionType,
        type: questionType,
        categoryId: selectedCategoryId,
        categoryName:
          categories.find((c) => c.id === selectedCategoryId)?.name || defaultCategoryName,
        topic: resolvedTopic,
        difficulty: resolvedDifficulty,
        cognitiveLevel: resolvedDifficulty === "HARD" ? "HOTS" : "LOTS",
        correctAnswer: computedCorrectAnswer,
        choices: finalChoices,
        choiceImages: finalChoiceImages,
        options: questionType === "MCQ" ? options : undefined,
        textCorrectAnswer: questionType === "SHORT_ANSWER" ? computedCorrectAnswer : undefined,
        feedback: description.trim(),
        description: description.trim(),
        isCaseStudy,
      };

      onSaveStagedQuestion(stagedItem, keepOpen);
      if (keepOpen) {
        resetFormFields();
      }
      return;
    }

    const payload = {
      question: questionText.trim() || rawContent,
      imageUrl: promptImageUrl.trim() || undefined,
      type: questionType,
      categoryId: selectedCategoryId,
      topic: resolvedTopic,
      difficulty: resolvedDifficulty,
      cognitiveLevel: resolvedDifficulty === "HARD" ? "HOTS" : "LOTS",
      correctAnswer: computedCorrectAnswer,
      choices: finalChoices,
      choiceImages: finalChoiceImages,
      isCaseStudy: Boolean(isCaseStudy),
      feedback: description.trim(),
    };

    // If initialData exists and is a persisted question (has id not starting with staged-)
    if (initialData?.id && !String(initialData.id).startsWith("staged-")) {
      try {
        await updateQuestionMutation.mutateAsync({
          id: initialData.id,
          ...payload,
        });
        onQuestionCreated?.();
        onOpenChange(false);
      } catch {
        // Handled by mutation toast
      }
      return;
    }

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

  const isSubmitting =
    createQuestionMutation.isPending || updateQuestionMutation.isPending;

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full data-[side=right]:w-full data-[side=right]:max-w-2xl data-[side=right]:sm:max-w-3xl data-[side=right]:lg:max-w-4xl data-[side=right]:xl:max-w-5xl sm:max-w-3xl lg:max-w-4xl xl:max-w-5xl p-0 flex flex-col gap-0 overflow-hidden bg-background text-foreground font-sans border-l border-border"
        >
          {/* Header */}
          <SheetHeader className="px-6 pt-5 pb-4 border-b border-border/70 flex flex-row items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <SheetTitle className="text-lg font-bold text-foreground tracking-tight">
                {initialData ? "Edit Question" : "Create New Question"}
              </SheetTitle>
              {isCaseStudy && (
                <span className="rounded-md bg-amber-500/15 border border-amber-500/35 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5 animate-in fade-in duration-150">
                  <BookOpen size={12} className="stroke-[2.5]" />
                  <span>Case Study Question</span>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
              aria-label="Close sheet"
            >
              <X size={18} />
            </button>
          </SheetHeader>

          {/* Scrollable Form Body */}
          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-5">
            {/* Top Row: Question Type (Left) & Meta Fields (Right) */}
            <div className="flex flex-col lg:flex-row gap-6 items-start justify-between">
              {/* Question Type Selection */}
              <div className="flex-1 w-full space-y-2">
                <Label className="text-xs font-semibold text-foreground">
                  Question Type
                </Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                        <span className="text-xs text-muted-foreground leading-tight mt-1 text-center">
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
                      {categories.length === 0 ? (
                        <SelectItem value="none" disabled className="text-xs">
                          No Subjects Assigned
                        </SelectItem>
                      ) : (
                        categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id} className="text-xs">
                            {cat.name}
                          </SelectItem>
                        ))
                      )}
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

            {/* Case Study Designation & Indicator Strip */}
            <QuestionCaseStudyToggle
              id="create-modal-case-study-toggle"
              isCaseStudy={isCaseStudy}
              onCaseStudyChange={setIsCaseStudy}
            />

            {/* Question Stem Section with Live WYSIWYG Document Editor */}
            <div className="space-y-1.5">
              <Label htmlFor="question-text-editor" className="text-xs font-semibold text-foreground">
                Question
              </Label>
              <div className="rounded-md border border-border bg-card overflow-hidden focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/10 transition-colors shadow-2xs">
                {/* WYSIWYG Toolbar */}
                <div className="bg-muted/40 border-b border-border/80 px-2.5 py-1.5 flex flex-wrap items-center gap-0.5 text-muted-foreground select-none">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      executeCommand("bold");
                    }}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Bold (Ctrl+B)"
                  >
                    <Bold size={13} className="stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      executeCommand("italic");
                    }}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Italic (Ctrl+I)"
                  >
                    <Italic size={13} className="stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      executeCommand("underline");
                    }}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Underline (Ctrl+U)"
                  >
                    <Underline size={13} className="stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      executeCommand("strikeThrough");
                    }}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Strikethrough"
                  >
                    <Strikethrough size={13} className="stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      executeCommand("foreColor", "#dc2626");
                    }}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Text Color"
                  >
                    <Baseline size={13} className="stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      executeCommand("highlight");
                    }}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Highlight"
                  >
                    <Highlighter size={13} className="stroke-[2.5]" />
                  </button>

                  <div className="h-4 w-px bg-border/80 mx-1" />

                  {/* Sub/Superscript */}
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      executeCommand("subscript");
                    }}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Subscript"
                  >
                    <Subscript size={13} className="stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      executeCommand("superscript");
                    }}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Superscript"
                  >
                    <Superscript size={13} className="stroke-[2.5]" />
                  </button>

                  <div className="h-4 w-px bg-border/80 mx-1" />

                  {/* Link & Image Upload */}
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      const url = prompt("Enter URL:", "https://");
                      if (url) executeCommand("createLink", url);
                    }}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors"
                    title="Insert Link"
                  >
                    <LinkIcon size={13} className="stroke-[2.5]" />
                  </button>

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
                  <button
                    type="button"
                    onClick={() => promptFileInputRef.current?.click()}
                    disabled={isPromptUploading}
                    className="size-7 p-0 rounded-md text-foreground/80 hover:text-foreground hover:bg-muted cursor-pointer flex items-center justify-center transition-colors disabled:opacity-50"
                    title="Attach Image to Prompt"
                  >
                    {isPromptUploading ? (
                      <Loader2 size={13} className="animate-spin text-primary" />
                    ) : (
                      <ImageIcon size={13} className="stroke-[2.5]" />
                    )}
                  </button>
                </div>

                {/* Live WYSIWYG Document Editor (Direct In-Place Preview like Google Docs) */}
                <div className="relative min-h-[115px] bg-background">
                  {isEditorEmpty && (
                    <div
                      onClick={() => editorRef.current?.focus()}
                      className="absolute top-3.5 left-3.5 text-sm text-muted-foreground/60 pointer-events-none select-none font-sans"
                    >
                      {isCaseStudy
                        ? "Formulate the case study scenario, patient history, clinical/lab findings, and question prompt..."
                        : "What is the primary source of coral calcium?"}
                    </div>
                  )}
                  <div
                    id="question-text-editor"
                    ref={editorRef}
                    contentEditable
                    role="textbox"
                    aria-multiline="true"
                    suppressContentEditableWarning
                    onInput={handleEditorInput}
                    onBlur={handleEditorInput}
                    className="min-h-[115px] p-3.5 text-sm leading-relaxed outline-none focus:outline-none font-sans [&_ul]:list-disc [&_ul]:ml-5 [&_ol]:list-decimal [&_ol]:ml-5 [&_mark]:bg-amber-400/25 [&_mark]:dark:bg-amber-500/30 [&_mark]:px-1 [&_mark]:rounded [&_u]:underline [&_u]:underline-offset-2 [&_del]:line-through [&_del]:text-muted-foreground [&_a]:text-primary [&_a]:underline"
                  />
                </div>
              </div>

              {/* Prompt Image Preview Banner */}
              {promptImageUrl && (
                <div className="relative rounded-md border border-border bg-muted/30 p-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 rounded-md overflow-hidden border border-border bg-card shrink-0">
                      <img
                        src={promptImageUrl}
                        alt="Question prompt attachment"
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-foreground">
                        Question Prompt Image Attached
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Will appear alongside the question wording for examinees
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => setIsZoomOpen(true)}
                      className="size-7 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
                      title="Preview large image"
                    >
                      <Maximize2 size={13} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => setPromptImageUrl("")}
                      className="size-7 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                      title="Remove image"
                    >
                      <X size={14} />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Description (Optional) */}
            <div className="space-y-1.5">
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  isCaseStudy
                    ? "Description / Clinical Rationale (Optional) - Explain diagnostic reasoning for this case study..."
                    : "Description (Optional)"
                }
                className="h-10 rounded-md bg-background border-input text-xs placeholder:text-muted-foreground/70"
              />
            </div>

            {/* Options Section */}
            <div className="space-y-3 pt-1">
              <Label className="text-xs font-semibold text-foreground block">
                {questionType === "SHORT_ANSWER"
                  ? "Correct Text Answer"
                  : questionType === "TRUE_FALSE"
                    ? "Evaluation Key (Binary Choice)"
                    : "Multiple Choice Options"}
              </Label>

              {questionType === "SHORT_ANSWER" ? (
                /* Text Input Correct Answer Key */
                <div className="space-y-2">
                  <Input
                    value={textCorrectAnswer}
                    onChange={(e) => setTextCorrectAnswer(e.target.value)}
                    placeholder="Enter the exact correct text answer (e.g., Coral reefs)..."
                    className="h-10 rounded-md bg-background border-input text-xs placeholder:text-muted-foreground/60"
                  />
                  <p className="text-xs text-muted-foreground">
                    Examinees will be scored by exact match with this text key (case-insensitive).
                  </p>
                </div>
              ) : questionType === "TRUE_FALSE" ? (
                /* True / False Binary Cards */
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(["True", "False"] as const).map((val) => {
                      const isSelected = tfCorrect === val;
                      return (
                        <div
                          key={val}
                          onClick={() => setTfCorrect(val)}
                          className={`flex items-center justify-between p-4 rounded-md border cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-primary/10 border-primary text-primary font-bold shadow-2xs"
                              : "bg-card border-border text-foreground hover:bg-muted/40 font-medium"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`size-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                                isSelected
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-muted-foreground/40"
                              }`}
                            >
                              {isSelected && <Check className="size-2.5 stroke-[3]" />}
                            </div>
                            <span className="text-sm font-semibold">{val}</span>
                          </div>
                          {isSelected && (
                            <Badge variant="success-light" className="gap-1 font-semibold">
                              <Check className="size-2.5 stroke-[3]" />
                              Correct Key
                            </Badge>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Select which answer is the designated evaluation key for examinees.
                  </p>
                </div>
              ) : (
                /* Sortable Multiple Choice Options */
                <div className="space-y-2">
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
                          <div className="size-4 rounded-full border border-muted-foreground/40 flex items-center justify-center shrink-0" />

                          {/* Text Field */}
                          <Input
                            value={option.text}
                            onChange={(e) => handleOptionTextChange(option.id, e.target.value)}
                            placeholder="Option description"
                            className="flex-1 h-9 rounded-md bg-background border-input text-sm"
                          />

                          {/* Option Image Upload */}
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
          <SheetFooter className="mt-auto px-6 py-5 border-t border-border/70 bg-muted/15 flex flex-row items-center justify-end gap-2 shrink-0">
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
            {!initialData && (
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
            )}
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
              ) : initialData ? (
                "Update Question"
              ) : (
                "Save"
              )}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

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

export const CreateQuestionSheet = CreateQuestionModal;

