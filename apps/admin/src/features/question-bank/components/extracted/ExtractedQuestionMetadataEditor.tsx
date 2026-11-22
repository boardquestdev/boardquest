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
import { Brain, BookOpen } from "lucide-react";
import { getCognitiveLevelMapping } from "@/utils/cognitiveLevel";

interface ExtractedQuestionMetadataEditorProps {
  type: string;
  difficulty: string;
  subject?: string;
  topic: string;
  isCaseStudy?: boolean;
  onTypeChange: (newType: string) => void;
  onDifficultyChange: (newDifficulty: string) => void;
  onSubjectChange?: (newSubject: string) => void;
  onTopicChange: (newTopic: string) => void;
  onCaseStudyChange?: (val: boolean) => void;
}

export default function ExtractedQuestionMetadataEditor({
  type,
  difficulty,
  subject,
  topic,
  isCaseStudy = false,
  onTypeChange,
  onDifficultyChange,
  onSubjectChange,
  onTopicChange,
  onCaseStudyChange,
}: ExtractedQuestionMetadataEditorProps) {
  const cognitiveInfo = getCognitiveLevelMapping(difficulty || "EASY");

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-start">
        {/* Type */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
            Question Type
          </Label>
          <Select value={type || "MCQ"} onValueChange={onTypeChange}>
            <SelectTrigger className="h-8 text-xs bg-background w-full">
              <SelectValue placeholder="Question Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MCQ" className="text-xs font-medium">
                Multiple Choice (MCQ)
              </SelectItem>
              <SelectItem value="TRUE_FALSE" className="text-xs font-medium">
                True / False
              </SelectItem>
              <SelectItem value="SHORT_ANSWER" className="text-xs font-medium">
                Short Answer / Identification
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Difficulty */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
            Difficulty Level
          </Label>
          <Select
            value={difficulty || "MEDIUM"}
            onValueChange={onDifficultyChange}
          >
            <SelectTrigger className="h-8 text-xs bg-background w-full">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="EASY" className="text-xs font-medium">
                Easy Level (LOTS)
              </SelectItem>
              <SelectItem value="MEDIUM" className="text-xs font-medium">
                Medium Level (LOTS / Lower HOTS)
              </SelectItem>
              <SelectItem value="HARD" className="text-xs font-medium">
                Hard Level (HOTS)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Subject */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
            Subject
          </Label>
          <Input
            value={subject || ""}
            onChange={(e) => onSubjectChange?.(e.target.value)}
            placeholder="e.g. Clinical Chemistry"
            className="h-8 text-xs bg-background w-full"
          />
        </div>

        {/* Topic */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">
            Topic
          </Label>
          <Input
            value={topic}
            onChange={(e) => onTopicChange(e.target.value)}
            placeholder="e.g. Acid-Base Balance"
            className="h-8 text-xs bg-background w-full"
          />
        </div>
      </div>

      {/* Case Study Checkbox & Indicator */}
      {onCaseStudyChange && (
        <div
          className={`flex items-center justify-between p-2.5 px-3 rounded-md border transition-all ${
            isCaseStudy
              ? "bg-amber-500/10 border-amber-500/30"
              : "bg-muted/20 border-border/70"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Checkbox
              id={`extracted-case-study-${topic}`}
              checked={isCaseStudy}
              onCheckedChange={(checked) => onCaseStudyChange(Boolean(checked))}
              className="data-[state=checked]:bg-amber-600 data-[state=checked]:border-amber-600"
            />
            <Label
              htmlFor={`extracted-case-study-${topic}`}
              className="text-xs font-bold text-foreground cursor-pointer select-none"
            >
              Case Study Question
            </Label>
          </div>
          {isCaseStudy ? (
            <span className="rounded-md bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:text-amber-300 flex items-center gap-1">
              <BookOpen size={10} className="stroke-[2.5]" />
              <span>TAGGED AS CASE STUDY</span>
            </span>
          ) : (
            <span className="text-[10px] text-muted-foreground">Standard Question</span>
          )}
        </div>
      )}

      {/* Dynamic Cognitive Level & Focus Guidance Banner tied to Difficulty */}
      <div
        className={`p-2.5 rounded-md border text-xs flex items-start gap-2.5 transition-all duration-200 shadow-2xs ${cognitiveInfo.badgeClass}`}
      >
        <div className="p-1 rounded bg-background/80 shrink-0 mt-0.5 border border-current/15">
          <Brain className="w-3.5 h-3.5 text-current" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-75">
              Primary Cognitive Level:
            </span>
            <span className="font-bold text-[11px] bg-background/90 px-1.5 py-0.2 rounded border border-current/25">
              {cognitiveInfo.label}
            </span>
            <span className="text-[10px] opacity-80">
              ({cognitiveInfo.fullTitle})
            </span>
          </div>
          <p className="text-[11px] opacity-95 mt-0.5 leading-relaxed">
            <strong className="font-semibold">Typical Focus:</strong>{" "}
            {cognitiveInfo.typicalFocus}
          </p>
        </div>
      </div>
    </div>
  );
}
