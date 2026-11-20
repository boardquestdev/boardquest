import React from "react";
import { BookOpen, RotateCcw } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SubjectDropdownSelectorProps {
  categories: any[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  totalQuestionsCount: number;
  getQuestionCount: (cat: any) => number;
  className?: string;
}

export function SubjectDropdownSelector({
  categories = [],
  selectedCategory = "ALL",
  onSelectCategory,
  totalQuestionsCount = 0,
  getQuestionCount,
  className,
}: SubjectDropdownSelectorProps) {
  const activeCategory = categories.find((c: any) => c.id === selectedCategory);
  const isAll = selectedCategory === "ALL" || !selectedCategory;
  const activeCount = isAll
    ? totalQuestionsCount
    : activeCategory
      ? getQuestionCount(activeCategory)
      : 0;

  return (
    <div className={cn("flex items-center gap-1.5 font-sans", className)}>
      <Select
        value={selectedCategory || "ALL"}
        onValueChange={(val) => onSelectCategory(val)}
      >
        <SelectTrigger
          size="sm"
          className="min-w-[190px] sm:min-w-[220px] max-w-[320px] bg-background border-border text-xs font-semibold cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2 truncate flex-1 min-w-0 mr-1">
            <BookOpen className="size-3.5 text-primary shrink-0" />
            <span className="truncate font-medium">
              {isAll ? "All Subjects" : activeCategory?.name || "Subject Filter"}
            </span>
          </div>
          <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-bold shrink-0 tabular-nums">
            {activeCount}
          </span>
          <span className="sr-only">
            <SelectValue placeholder="All Subjects" />
          </span>
        </SelectTrigger>

        <SelectContent
          position="popper"
          align="start"
          sideOffset={4}
          className="w-[250px] sm:w-[290px] max-h-72 p-1 border-border bg-popover font-sans"
        >
          <SelectGroup>
            <SelectLabel className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground px-2 py-1 flex items-center justify-between">
              <span>Filter by Subject</span>
              <span className="font-mono text-[10px] font-normal tabular-nums">
                {categories.length} total
              </span>
            </SelectLabel>

            <SelectItem
              value="ALL"
              className="py-1.5 px-2 text-xs cursor-pointer rounded-md focus:bg-primary/10 focus:text-primary"
            >
              <div className="flex items-center justify-between w-full gap-3 font-semibold">
                <div className="flex items-center gap-2 truncate">
                  <BookOpen className="size-3.5 text-primary shrink-0" />
                  <span className="truncate">All Subjects</span>
                </div>
                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-full bg-primary/15 text-primary font-bold shrink-0 tabular-nums">
                  {totalQuestionsCount}
                </span>
              </div>
            </SelectItem>

            <SelectSeparator className="my-1 border-border/60" />

            {categories.length === 0 ? (
              <div className="py-4 text-center text-xs text-muted-foreground">
                No subjects found
              </div>
            ) : (
              categories.map((cat: any) => {
                const count = getQuestionCount(cat);
                const isSelected = selectedCategory === cat.id;

                return (
                  <SelectItem
                    key={cat.id}
                    value={cat.id}
                    className="py-1.5 px-2 text-xs cursor-pointer rounded-md focus:bg-primary/10 focus:text-primary"
                  >
                    <div className="flex items-center justify-between w-full gap-3">
                      <div className="flex items-center gap-2 truncate">
                        <BookOpen
                          className={cn(
                            "size-3.5 shrink-0",
                            isSelected ? "text-primary" : "text-muted-foreground"
                          )}
                        />
                        <span
                          className={cn(
                            "truncate",
                            isSelected
                              ? "font-semibold text-primary"
                              : "font-normal text-foreground"
                          )}
                        >
                          {cat.name}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground shrink-0 font-medium tabular-nums">
                        {count}
                      </span>
                    </div>
                  </SelectItem>
                );
              })
            )}
          </SelectGroup>
        </SelectContent>
      </Select>

      {!isAll && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onSelectCategory("ALL")}
          className="text-xs text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
          title="Reset to All Subjects"
        >
          <RotateCcw className="size-3 mr-1" />
          <span>Reset</span>
        </Button>
      )}
    </div>
  );
}

export default SubjectDropdownSelector;
