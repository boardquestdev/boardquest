import {
  FolderOpen,
  Calendar,
  CalendarPlus,
  Plus,
  Pencil,
  Trash2,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface SchoolYearDirectoryListProps {
  schoolYears: string[];
  statsMap: Record<string, { count: number; completedCount: number }>;
  isLoading: boolean;
  onSelectSchoolYear: (sy: string) => void;
  onEditSchoolYear: (sy: string) => void;
  onDeleteSchoolYear: (sy: string) => void;
  onCreateClick: () => void;
}

export function SchoolYearDirectoryList({
  schoolYears,
  statsMap,
  isLoading,
  onSelectSchoolYear,
  onEditSchoolYear,
  onDeleteSchoolYear,
  onCreateClick,
}: SchoolYearDirectoryListProps) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
        <FolderOpen size={16} className="text-primary" />
        School Year Directory
      </h2>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-16 text-muted-foreground gap-2">
          <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-xs">Loading school years from database...</span>
        </div>
      ) : schoolYears.length === 0 ? (
        <Card className="rounded-2xl border-border bg-card overflow-hidden shadow-xs">
          <div className="flex flex-col items-center justify-center p-14 text-center space-y-3">
            <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
              <CalendarPlus className="size-7" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="text-base font-bold text-foreground">
                No School Years Added Yet
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Start by adding your review center's active school year to begin
                enrolling students.
              </p>
            </div>
            <Button
              onClick={onCreateClick}
              size="sm"
              className="mt-2 font-bold text-xs rounded-xl gap-1.5 cursor-pointer"
            >
              <Plus size={14} />
              <span>New School Year</span>
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="rounded-2xl border-border bg-card overflow-hidden shadow-xs divide-y divide-border/60">
          {schoolYears.map((sy, index) => {
            const stats = statsMap[sy] || { count: 0, completedCount: 0 };
            const isFirst = index === 0;

            return (
              <div
                key={sy}
                onClick={() => onSelectSchoolYear(sy)}
                className="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors cursor-pointer group"
              >
                {/* Left: Icon & Title */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="size-10 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Calendar className="size-5" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                        School Year {sy}
                      </span>
                      {isFirst && (
                        <span className="text-[9.5px] font-extrabold bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-md">
                          Latest
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-muted-foreground">
                      {stats.count === 0
                        ? "No students enrolled yet"
                        : `${stats.count} enrolled student${stats.count === 1 ? "" : "s"}`}
                    </p>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditSchoolYear(sy);
                      }}
                      className="size-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                      title={`Edit School Year ${sy}`}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSchoolYear(sy);
                      }}
                      className="size-8 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                      title={`Delete School Year ${sy}`}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-bold text-primary group-hover:translate-x-0.5 transition-transform border-l border-border/80 pl-3">
                    <span className="hidden sm:inline">View Students</span>
                    <ChevronRight className="size-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}
