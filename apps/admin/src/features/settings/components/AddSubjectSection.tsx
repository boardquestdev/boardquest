import { useState, useEffect } from "react";
import { BookOpen, Plus, Trash2, ArrowUpRight, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/reui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useConfirm } from "@/components/modal";
import {
  useCategories,
  useSubjectsTotalCount,
  useDeleteCategory,
  type Category,
} from "@/features/subjects/api/useCategories";
import { CreateCategoryDialog } from "@/features/subjects/components/categories/CreateCategoryDialog";
import { DynamicIcon } from "@/components/custom/sidebar/dynamic-icon";

export default function AddSubjectSection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { confirm } = useConfirm();
  const deleteCategoryMutation = useDeleteCategory();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [filterSearch, setFilterSearch] = useState("");

  // Auto-open modal if requested via URL params
  useEffect(() => {
    if (
      searchParams.get("create") === "true" ||
      searchParams.get("add") === "true" ||
      searchParams.get("modal") === "true"
    ) {
      setIsAddModalOpen(true);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("create");
      nextParams.delete("add");
      nextParams.delete("modal");
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const {
    data: categories = [],
    isLoading,
    isError,
    refetch,
  } = useCategories();

  const { data: totalCount = 0 } = useSubjectsTotalCount();

  const handleDeleteSubject = async (subject: Category) => {
    const targetId = subject.id || subject._id;
    if (!targetId) return;

    const confirmed = await confirm({
      title: "Delete Subject Category",
      description: (
        <>
          Are you sure you want to delete{" "}
          <strong className="text-foreground">{subject.name}</strong>? This action
          cannot be undone.
        </>
      ),
      variant: "destructive",
      confirmText: "Delete Subject",
    });

    if (confirmed) {
      deleteCategoryMutation.mutate(targetId);
    }
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(filterSearch.toLowerCase().trim()),
  );

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* ── 1. Focused Header for Subject Management ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-border sticky top-0 bg-background/95 backdrop-blur-md z-10 -mt-2 pt-1 font-sans">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
            <BookOpen className="size-5 text-primary" aria-hidden="true" />
            Subject Management
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage curriculum subjects, question banks, and register new exam domains.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <Button
            type="button"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="cursor-pointer font-medium gap-1.5"
          >
            <Plus aria-hidden="true" />
            <span>Add Subject</span>
          </Button>
        </div>
      </div>

      {/* ── 2. Subjects Directory ── */}
      <div className="flex flex-col gap-3 font-sans">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-foreground tracking-tight flex items-center gap-2">
              <span>Curriculum Subjects Directory</span>
            </h2>
            <Badge variant="secondary" className="text-[11px] font-semibold">
              {totalCount || categories.length} total
            </Badge>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              placeholder="Search subjects..."
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              className="h-8 pl-8 text-xs bg-muted/30 border border-border"
            />
          </div>
        </div>

        {/* Directory Content / Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-md" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-md border border-destructive/20 bg-destructive/5 p-4 text-center">
            <p className="text-xs text-destructive font-medium">
              Failed to load curriculum subjects.
            </p>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => refetch()}
              className="mt-2 text-xs"
            >
              Retry
            </Button>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="rounded-md border border-border/80 bg-card p-8 text-center flex flex-col items-center justify-center gap-3">
            <div className="p-3 bg-muted rounded-full text-muted-foreground">
              <BookOpen size={24} aria-hidden="true" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <p className="text-sm font-semibold text-foreground">
                {filterSearch ? "No matching subjects found" : "No subjects registered yet"}
              </p>
              <p className="text-xs text-muted-foreground max-w-sm">
                {filterSearch
                  ? `No subject matches "${filterSearch}". Try a different keyword.`
                  : "Add your first curriculum subject domain to begin configuring exam topics and questions."}
              </p>
            </div>
            {!filterSearch && (
              <Button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="gap-1.5 cursor-pointer font-medium text-xs mt-1"
              >
                <Plus size={14} aria-hidden="true" />
                Add Subject
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCategories.map((subject) => {
              const subjectId = subject.id || subject._id;
              const topicsCount = subject.topics?.length ?? 0;
              const questionsCount = subject.questionsCount ?? 0;

              return (
                <div
                  key={subjectId}
                  className="bg-card border border-border rounded-md p-3.5 flex flex-col justify-between gap-3 shadow-xs hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-md bg-primary/10 text-primary border border-primary/20 shrink-0">
                        <DynamicIcon name={subject.icon || "BookOpen"} className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-foreground truncate" title={subject.name}>
                          {subject.name}
                        </h3>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {topicsCount} topic{topicsCount !== 1 ? "s" : ""} · {questionsCount} question{questionsCount !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={() => handleDeleteSubject(subject)}
                      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer shrink-0"
                      title="Delete Subject"
                      aria-label={`Delete ${subject.name}`}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/60">
                    <span className="text-[10px] text-muted-foreground font-mono">
                      ID: {subjectId?.slice(-6).toUpperCase()}
                    </span>
                    <Link
                      to={`/subject-management/${subjectId}/topics`}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                    >
                      <span>Manage Topics</span>
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── 3. Create Subject Modal Dialog ── */}
      <CreateCategoryDialog
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
      />
    </div>
  );
}
