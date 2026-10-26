import { Link } from "react-router-dom";
import { ArrowLeft, UserPlus, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatSchoolYearInput, normalizeSchoolYear } from "@/lib/utils";

interface AddStudentsHeaderProps {
  backTarget: string;
  backTitle: string;
  companyName?: string;
  allSchoolYears: string[];
  selectedSchoolYear: string;
  onSchoolYearChange: (sy: string) => void;
  isCustomSchoolYear: boolean;
  onCustomSchoolYearToggle: (isCustom: boolean) => void;
  customSchoolYear: string;
  onCustomSchoolYearChange: (val: string) => void;
  isPending: boolean;
}

export function AddStudentsHeader({
  backTarget,
  backTitle,
  companyName,
  allSchoolYears,
  selectedSchoolYear,
  onSchoolYearChange,
  isCustomSchoolYear,
  onCustomSchoolYearToggle,
  customSchoolYear,
  onCustomSchoolYearChange,
  isPending,
}: AddStudentsHeaderProps) {
  return (
    <div className="pb-3 border-b border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={backTarget}
              className="p-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all shadow-xs cursor-pointer mr-0.5"
              title={backTitle}
            >
              <ArrowLeft className="size-4" />
            </Link>

            <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2.5">
              <UserPlus className="size-6 text-primary shrink-0" />
              <span>Add Enrolled Students</span>
            </h1>
          </div>

          <p className="text-xs text-muted-foreground mt-0.5">
            Enroll MedTech students into {companyName || "your review center"}{" "}
            individually or via bulk spreadsheet import.
          </p>
        </div>

        {/* School Year Selector badge */}
        <div className="flex items-center gap-2 bg-card p-1.5 rounded-xl border border-border self-start sm:self-auto">
          <Calendar className="size-3.5 text-primary ml-1.5 shrink-0" />
          <Select
            value={isCustomSchoolYear ? "CUSTOM" : selectedSchoolYear}
            onValueChange={(val) => {
              if (val === "CUSTOM") {
                onCustomSchoolYearToggle(true);
              } else {
                onCustomSchoolYearToggle(false);
                onSchoolYearChange(val);
              }
            }}
            disabled={isPending}
          >
            <SelectTrigger className="h-7 text-xs font-bold border-0 shadow-none bg-transparent gap-1.5">
              <SelectValue placeholder="School Year" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              {allSchoolYears.map((sy) => (
                <SelectItem
                  key={sy}
                  value={sy}
                  className="text-xs font-semibold"
                >
                  S.Y. {sy}
                </SelectItem>
              ))}
              <SelectItem
                value="CUSTOM"
                className="text-xs font-semibold text-primary"
              >
                + Custom S.Y...
              </SelectItem>
            </SelectContent>
          </Select>

          {isCustomSchoolYear && (
            <Input
              value={customSchoolYear}
              onChange={(e) =>
                onCustomSchoolYearChange(formatSchoolYearInput(e.target.value))
              }
              onBlur={() =>
                onCustomSchoolYearChange(normalizeSchoolYear(customSchoolYear))
              }
              placeholder="2026-2027"
              maxLength={9}
              className="h-7 w-28 text-xs font-mono rounded-lg bg-background border-border"
              disabled={isPending}
            />
          )}
        </div>
      </div>
    </div>
  );
}
