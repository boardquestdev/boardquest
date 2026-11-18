import React from "react";
import { Brain, Tag, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getCognitiveLevelMapping } from "@/utils/cognitiveLevel";

interface QuestionMetaStripProps {
  format: string;
  difficulty: string;
  topic?: string | null;
  cognitiveLevel?: string | null;
  isCaseStudy?: boolean;
}

const getDifficultyBadgeVariant = (diff?: string) => {
  switch ((diff || "").toUpperCase()) {
    case "EASY":
      return "success-light";
    case "MEDIUM":
      return "warning-light";
    case "HARD":
      return "destructive-light";
    default:
      return "outline";
  }
};

export function QuestionMetaStrip({
  format,
  difficulty,
  topic,
  cognitiveLevel,
  isCaseStudy = false,
}: QuestionMetaStripProps) {
  const cognitiveInfo = getCognitiveLevelMapping(difficulty);
  const displayCognitiveLevel = cognitiveLevel || cognitiveInfo.label;

  return (
    <div className="py-2.5 px-4 sm:px-5 border-b border-border/60 bg-muted/20 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs min-w-0">
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Format:
        </span>
        <Badge variant="outline" className="text-[11px] font-semibold py-0">
          {format}
        </Badge>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Difficulty:
        </span>
        <Badge
          variant={getDifficultyBadgeVariant(difficulty)}
          className="text-[11px] font-semibold py-0 uppercase"
        >
          {difficulty}
        </Badge>
      </div>

      {/* Primary Cognitive Level tied to Difficulty */}
      <div
        className="flex items-center gap-1.5 shrink-0"
        title={`Typical Focus: ${cognitiveInfo.typicalFocus} (${cognitiveInfo.fullTitle})`}
      >
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
          <Brain size={11} className="text-muted-foreground/80 shrink-0" />
          Cognitive Level:
        </span>
        <Badge
          variant="outline"
          className={`text-[11px] font-semibold py-0 ${cognitiveInfo.badgeClass}`}
        >
          {displayCognitiveLevel}
        </Badge>
      </div>

      <div className="flex items-center gap-1.5 min-w-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
          Topic:
        </span>
        <span className="font-medium text-foreground flex items-center gap-1 text-[11px] min-w-0 truncate">
          <Tag size={11} className="text-primary/70 shrink-0" />
          <span className="truncate">{topic || "General"}</span>
        </span>
      </div>

      {isCaseStudy && (
        <div className="flex items-center gap-1.5 shrink-0">
          <Badge
            variant="warning-light"
            className="text-[11px] font-bold gap-1 py-0 shrink-0"
          >
            <BookOpen size={11} className="stroke-[2.5]" />
            <span>Case Study</span>
          </Badge>
        </div>
      )}
    </div>
  );
}

export default QuestionMetaStrip;
