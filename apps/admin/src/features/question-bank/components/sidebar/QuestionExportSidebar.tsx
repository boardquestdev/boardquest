import React, { useMemo } from "react";
import {
  ChevronLeft,
  SlidersHorizontal,
  RotateCcw,
  Printer,
  Loader2,
  FileQuestion,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuestionExportStore } from "../../store/questionExportStore";
import { useAllApprovedQuestionsExport } from "../../api/useAllApprovedQuestionsExport";
import { normalizeQuestionType } from "../../services/questionPdfExportService";

export interface QuestionExportSidebarProps {
  onBack?: () => void;
  className?: string;
}

export function QuestionExportSidebar({
  onBack,
  className = "",
}: QuestionExportSidebarProps) {
  const { data: allQuestions, isLoading } = useAllApprovedQuestionsExport();
  const rawQuestions = useMemo(() => allQuestions || [], [allQuestions]);

  const {
    mode,
    setMode,
    includeExplanations,
    setIncludeExplanations,
    includeMetadata,
    setIncludeMetadata,
    filterType,
    setFilterType,
    filterSubject,
    setFilterSubject,
    filterTopic,
    setFilterTopic,
    filterDifficulty,
    setFilterDifficulty,
    filterAuthor,
    setFilterAuthor,
    resetFilters,
    isPrinting,
  } = useQuestionExportStore();

  // Question counts per type
  const typeCounts = useMemo(() => {
    let mcq = 0;
    let tf = 0;
    let sa = 0;
    for (const q of rawQuestions) {
      const norm = normalizeQuestionType(q.type);
      if (norm === "MCQ") mcq++;
      else if (norm === "TRUE_FALSE") tf++;
      else if (norm === "SHORT_ANSWER") sa++;
    }
    return { mcq, tf, sa, total: rawQuestions.length };
  }, [rawQuestions]);

  // Question counts per difficulty
  const difficultyCounts = useMemo(() => {
    let easy = 0;
    let medium = 0;
    let hard = 0;
    for (const q of rawQuestions) {
      const diff = (q.difficulty || "MEDIUM").toUpperCase();
      if (diff === "EASY") easy++;
      else if (diff === "HARD") hard++;
      else medium++;
    }
    return { easy, medium, hard };
  }, [rawQuestions]);

  // Distinct subjects available in rawQuestions
  const availableSubjects = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const q of rawQuestions) {
      const name = q.subject?.name || q.category?.name || "General Subject";
      const id = q.subjectId || q.categoryId || q.subject?.id || q.category?.id || name;
      const item = map.get(id);
      if (item) {
        item.count++;
      } else {
        map.set(id, { id, name, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [rawQuestions]);

  // Distinct topics available in rawQuestions (filtered by selected subject if one is chosen)
  const availableTopics = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    for (const q of rawQuestions) {
      const subId =
        q.subjectId ||
        q.categoryId ||
        q.subject?.id ||
        q.category?.id ||
        q.subject?.name ||
        q.category?.name ||
        "General Subject";
      if (filterSubject !== "ALL" && subId !== filterSubject) {
        continue;
      }
      const topic = (q.topic || "").trim() || "Core Concept";
      const item = map.get(topic);
      if (item) {
        item.count++;
      } else {
        map.set(topic, { name: topic, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [rawQuestions, filterSubject]);

  // Distinct authors available in rawQuestions
  const availableAuthors = useMemo(() => {
    const map = new Map<string, { key: string; name: string; count: number }>();
    for (const q of rawQuestions) {
      let authorName = "Unknown Author";
      let authorKey: string;
      if (typeof q.author === "object" && q.author?.name) {
        authorName = q.author.name;
        authorKey = (q.author as any).id || (q as any).authorId || authorName;
      } else if (typeof q.author === "string" && q.author.trim()) {
        authorName = q.author.trim();
        authorKey = (q as any).authorId || authorName;
      } else if ((q as any).authorName) {
        authorName = (q as any).authorName;
        authorKey = (q as any).authorId || authorName;
      } else if ((q as any).authorId) {
        authorKey = (q as any).authorId;
        authorName = `Author (${(q as any).authorId.slice(0, 6)})`;
      } else {
        authorKey = "unknown";
      }

      const item = map.get(authorKey);
      if (item) {
        item.count++;
      } else {
        map.set(authorKey, { key: authorKey, name: authorName, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [rawQuestions]);

  // Active questions filtered by all 5 criteria in real-time
  const activeQuestions = useMemo(() => {
    return rawQuestions.filter((q) => {
      // 1. Question Type filter
      if (filterType !== "ALL") {
        const norm = normalizeQuestionType(q.type);
        if (norm !== filterType) return false;
      }

      // 2. Subject filter
      if (filterSubject !== "ALL") {
        const subId =
          q.subjectId ||
          q.categoryId ||
          q.subject?.id ||
          q.category?.id ||
          q.subject?.name ||
          q.category?.name;
        if (subId !== filterSubject) return false;
      }

      // 3. Topic filter
      if (filterTopic !== "ALL") {
        const topic = (q.topic || "").trim() || "Core Concept";
        if (topic !== filterTopic) return false;
      }

      // 4. Difficulty filter
      if (filterDifficulty !== "ALL") {
        const diff = (q.difficulty || "MEDIUM").toUpperCase();
        if (diff !== filterDifficulty) return false;
      }

      // 5. Author filter
      if (filterAuthor !== "ALL") {
        let authorKey = "unknown";
        if (typeof q.author === "object" && q.author?.name) {
          authorKey = (q.author as any).id || (q as any).authorId || q.author.name;
        } else if (typeof q.author === "string" && q.author.trim()) {
          authorKey = (q as any).authorId || q.author.trim();
        } else if ((q as any).authorName) {
          authorKey = (q as any).authorId || (q as any).authorName;
        } else if ((q as any).authorId) {
          authorKey = (q as any).authorId;
        }
        if (authorKey !== filterAuthor) return false;
      }

      return true;
    });
  }, [
    rawQuestions,
    filterType,
    filterSubject,
    filterTopic,
    filterDifficulty,
    filterAuthor,
  ]);

  const activeCount = activeQuestions.length;
  const totalCount = rawQuestions.length;

  const hasActiveFilters =
    filterType !== "ALL" ||
    filterSubject !== "ALL" ||
    filterTopic !== "ALL" ||
    filterDifficulty !== "ALL" ||
    filterAuthor !== "ALL";

  const handlePrintPdf = () => {
    window.dispatchEvent(new CustomEvent("boardquest:export-questions-print-pdf"));
  };

  return (
    <div
      className={`w-full flex flex-col h-full overflow-hidden font-sans bg-sidebar text-sidebar-foreground ${className}`}
    >
      {/* 1. Back Row Button */}
      {onBack && (
        <div className="p-2 border-b border-sidebar-border shrink-0">
          <Button
            type="button"
            variant="ghost"
            onClick={onBack}
            className="flex items-center justify-start gap-2 w-full h-auto px-2 py-1.5 rounded-md border-0 border-none bg-transparent text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors cursor-pointer group select-none text-left font-normal"
            title="Back to All Questions"
            aria-label="Back to All Questions"
          >
            <ChevronLeft
              size={15}
              className="shrink-0 text-sidebar-foreground/70 group-hover:text-sidebar-foreground transition-transform group-hover:-translate-x-0.5"
            />
            <FileQuestion className="size-3.5 text-primary shrink-0" />
            <span className="text-[11.5px] font-semibold text-sidebar-foreground group-hover:text-primary transition-colors truncate tracking-tight">
              All Questions
            </span>
          </Button>
        </div>
      )}

      {/* 2. Subheader: Document Filters + Reset Button */}
      <div className="px-3.5 py-2.5 border-b border-sidebar-border flex items-center justify-between shrink-0 bg-sidebar-accent/30">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={13} className="text-primary" />
          <span className="text-xs font-bold uppercase tracking-wider text-sidebar-foreground">
            Document Filters
          </span>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="h-6 text-[10.5px] px-2 text-primary hover:bg-sidebar-accent cursor-pointer gap-1 font-semibold rounded-md"
            title="Reset all filters"
          >
            <RotateCcw size={10} />
            <span>Reset</span>
          </Button>
        )}
      </div>

      {/* 3. Scrollable Filters Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Document Format Section */}
        <div className="space-y-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
            1. Document Format
          </span>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground">
              Layout Type
            </label>
            <Select
              value={mode}
              onValueChange={(val: "comprehensive" | "exam_only" | "exam_with_key") =>
                setMode(val)
              }
            >
              <SelectTrigger size="sm" className="w-full text-xs font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="comprehensive" className="text-xs">
                  Faculty Guide (Answers & Rationales)
                </SelectItem>
                <SelectItem value="exam_with_key" className="text-xs">
                  Exam Paper + Separate Key at End
                </SelectItem>
                <SelectItem value="exam_only" className="text-xs">
                  Exam Questionnaire Only (No Answers)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Toggles */}
          <div className="space-y-2 pt-1 bg-sidebar-accent/40 p-2.5 rounded-md border border-sidebar-border">
            {mode === "comprehensive" && (
              <label className="flex items-center justify-between cursor-pointer select-none py-0.5">
                <span className="text-xs font-medium text-sidebar-foreground">
                  Include Rationales
                </span>
                <Switch
                  checked={includeExplanations}
                  onCheckedChange={setIncludeExplanations}
                  className="scale-85"
                />
              </label>
            )}

            <label className="flex items-center justify-between cursor-pointer select-none py-0.5">
              <span className="text-xs font-medium text-sidebar-foreground">
                Show Difficulty & Topic
              </span>
              <Switch
                checked={includeMetadata}
                onCheckedChange={setIncludeMetadata}
                className="scale-85"
              />
            </label>
          </div>
        </div>

        <div className="h-px bg-sidebar-border" />

        {/* Filter Questions Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              2. Filter Questions
            </span>
            {hasActiveFilters && (
              <Badge variant="secondary" className="text-[9px] h-4 px-1.5 font-bold text-primary">
                Active
              </Badge>
            )}
          </div>

          {/* Filter 1: Question Type */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Question Type</span>
              {filterType !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="ALL" className="text-xs">All Types ({typeCounts.total})</SelectItem>
                <SelectItem value="MCQ" className="text-xs">Multiple Choice ({typeCounts.mcq})</SelectItem>
                <SelectItem value="TRUE_FALSE" className="text-xs">True / False ({typeCounts.tf})</SelectItem>
                <SelectItem value="SHORT_ANSWER" className="text-xs">Short Answer ({typeCounts.sa})</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filter 2: Subject */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Subject</span>
              {filterSubject !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterSubject} onValueChange={setFilterSubject}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium truncate">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="ALL" className="text-xs">All Subjects ({availableSubjects.length})</SelectItem>
                {availableSubjects.map((sub) => (
                  <SelectItem key={sub.id} value={sub.id} className="text-xs">
                    {sub.name} ({sub.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter 3: Topic */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Topic</span>
              {filterTopic !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterTopic} onValueChange={setFilterTopic}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium truncate">
                <SelectValue placeholder="All Topics" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="ALL" className="text-xs">All Topics ({availableTopics.length})</SelectItem>
                {availableTopics.map((top) => (
                  <SelectItem key={top.name} value={top.name} className="text-xs">
                    {top.name} ({top.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter 4: Difficulty */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Difficulty</span>
              {filterDifficulty !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium">
                <SelectValue placeholder="All Difficulties" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="ALL" className="text-xs">All Difficulties</SelectItem>
                <SelectItem value="EASY" className="text-xs">Easy ({difficultyCounts.easy})</SelectItem>
                <SelectItem value="MEDIUM" className="text-xs">Medium ({difficultyCounts.medium})</SelectItem>
                <SelectItem value="HARD" className="text-xs">Hard ({difficultyCounts.hard})</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filter 5: Author */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-sidebar-foreground flex items-center justify-between">
              <span>Author / Contributor</span>
              {filterAuthor !== "ALL" && (
                <span className="text-[10px] text-primary font-semibold">Filtered</span>
              )}
            </label>
            <Select value={filterAuthor} onValueChange={setFilterAuthor}>
              <SelectTrigger size="sm" className="w-full text-xs font-medium truncate">
                <SelectValue placeholder="All Authors" />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-60 font-sans">
                <SelectItem value="ALL" className="text-xs">All Authors ({availableAuthors.length})</SelectItem>
                {availableAuthors.map((authItem) => (
                  <SelectItem key={authItem.key} value={authItem.key} className="text-xs">
                    {authItem.name} ({authItem.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="h-px bg-sidebar-border" />

        {/* Matching Items Summary Stat Box */}
        <div className="p-2.5 bg-sidebar-accent/40 rounded-md border border-sidebar-border space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-muted-foreground">Matching Items</span>
            <span className="text-xs font-bold text-sidebar-foreground">
              {activeCount} of {totalCount}
            </span>
          </div>
          <div className="w-full bg-sidebar-border h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                width: `${totalCount > 0 ? (activeCount / totalCount) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* 4. Bottom Sticky CTA Button */}
      <div className="p-3 border-t border-sidebar-border bg-sidebar shrink-0 flex flex-col gap-2">
        <Button
          type="button"
          size="sm"
          onClick={handlePrintPdf}
          disabled={isLoading || isPrinting || activeCount === 0}
          className="w-full h-8 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs rounded-md gap-1.5 shadow-2xs cursor-pointer"
        >
          {isPrinting ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Download size={13} />
          )}
          <span>Export PDF ({activeCount})</span>
        </Button>
      </div>
    </div>
  );
}

export default QuestionExportSidebar;
