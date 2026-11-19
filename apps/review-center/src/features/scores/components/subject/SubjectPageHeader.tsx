import { ArrowLeft, BookOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MEDTECH_SUBJECT_DETAILS } from "../../types";
import type { MedTechSubject, MedTechSubjectDetail } from "../../types";

interface SubjectPageHeaderProps {
  currentSubjectName: MedTechSubject;
  subjectDetail?: MedTechSubjectDetail;
  selectedSchoolYear: string;
  subjects?: MedTechSubjectDetail[];
  onBack: () => void;
  onCreateOpen: () => void;
  onSubjectChange: (slug: string) => void;
}

export function SubjectPageHeader({
  currentSubjectName,
  subjectDetail,
  selectedSchoolYear,
  subjects = MEDTECH_SUBJECT_DETAILS,
  onBack,
  onCreateOpen,
  onSubjectChange,
}: SubjectPageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
      {/* Left: Subject Info */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-md border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all shadow-xs cursor-pointer mr-0.5"
            title="Back to All Subjects"
          >
            <ArrowLeft className="size-4" />
          </button>

          <div className="p-1.5 rounded-md bg-primary/10 text-primary shrink-0">
            <BookOpen className="size-5" />
          </div>

          <h1 className="text-2xl font-black text-foreground tracking-tight">
            {currentSubjectName}
          </h1>

          {subjectDetail?.isCustom ? (
            <Badge
              variant="outline"
              className="font-bold text-xs bg-primary/10 text-primary border-primary/20"
            >
              {subjectDetail?.weightPercent && subjectDetail.weightPercent > 0
                ? `${subjectDetail.weightPercent}% Weight • Custom`
                : "Custom Subject"}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="font-bold text-xs bg-primary/10 text-primary border-primary/20"
            >
              {subjectDetail?.weightPercent}% PRC Board Weight
            </Badge>
          )}

          {subjectDetail?.code && (
            <Badge variant="secondary" className="font-mono text-xs uppercase">
              {subjectDetail?.code}
            </Badge>
          )}
        </div>

        {subjectDetail?.description && (
          <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
            {subjectDetail.description}
          </p>
        )}
      </div>

      {/* Right: Stacked Top Actions */}
      <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
        <Button
          onClick={onCreateOpen}
          className="w-full sm:w-56 font-bold gap-1.5 shadow-sm text-xs h-9 px-4 cursor-pointer"
        >
          <Plus className="size-4" />
          <span>Create Assessment</span>
        </Button>

        {/* Fast Subject Switcher */}
        <Select
          value={subjectDetail?.slug || "clinical-chemistry"}
          onValueChange={onSubjectChange}
        >
          <SelectTrigger className="w-full sm:w-56 h-8 text-xs font-semibold bg-card border-border shadow-xs">
            <SelectValue placeholder="Switch Subject" />
          </SelectTrigger>
          <SelectContent>
            {subjects.map((s) => (
              <SelectItem
                key={s.slug}
                value={s.slug}
                className="text-xs font-medium"
              >
                {s.name} {s.isCustom ? "(Custom)" : `(${s.weightPercent}%)`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
