import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  ShieldCheck,
  Edit3,
  ChevronRight,
  Check,
  Trash2,
  Search,
} from "lucide-react";
import { Frame, FrameHeader, FrameTitle, FramePanel } from "@/components/reui/frame";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { showFeedback } from "@/components/modal";
import { useSubjects, useUpdateUserSubjects } from "@/features/users/api/useUsers";
import { getCategoryIcon } from "@/features/subjects";
import type { UserMember } from "@/features/users/types/types";
import { cn } from "@/lib/utils";

export interface UserSheetSubjectsSectionProps {
  member: UserMember;
  roleLabel: string;
  canManageCategories: boolean;
  onCloseSheet: () => void;
  onSubjectsUpdated?: (nextIds: string[]) => void;
}

const extractSubjectIds = (m?: Partial<UserMember> | null): string[] => {
  if (!m) return [];
  const rawList = m.handledSubjects || m.handledCategories;
  if (Array.isArray(rawList) && rawList.length > 0 && typeof rawList[0] === "object") {
    return rawList
      .map((c: any) => c.id || c._id)
      .filter((id: any): id is string => Boolean(id));
  }
  if (Array.isArray(m.handledSubjectIds) && m.handledSubjectIds.length > 0) {
    return m.handledSubjectIds.map(String);
  }
  if (Array.isArray(m.handledCategoryIds) && m.handledCategoryIds.length > 0) {
    return m.handledCategoryIds.map(String);
  }
  return [];
};

export function UserSheetSubjectsSection({
  member,
  roleLabel,
  canManageCategories,
  onCloseSheet,
  onSubjectsUpdated,
}: UserSheetSubjectsSectionProps) {
  const navigate = useNavigate();
  const [assignedSubjectIds, setAssignedSubjectIds] = useState<string[]>(() =>
    extractSubjectIds(member)
  );
  const [isEditSubjectsOpen, setIsEditSubjectsOpen] = useState(false);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectToRemove, setSubjectToRemove] = useState<any | null>(null);

  // Synchronize internal state whenever member props update
  useEffect(() => {
    setAssignedSubjectIds(extractSubjectIds(member));
  }, [
    member.id,
    member.handledSubjectIds,
    member.handledCategoryIds,
    member.handledSubjects,
    member.handledCategories,
  ]);

  // Subjects directory query and update mutation
  const { data: allSubjects = [], isLoading: isSubjectsLoading } = useSubjects({
    all: true,
  });
  const updateSubjectsMutation = useUpdateUserSubjects();

  const userRoleStr = String(member.role || "").toUpperCase();
  const isTeacher = userRoleStr === "TEACHER";

  // Derive handled subject items dynamically from active assigned IDs
  const handledCategories = useMemo(() => {
    return assignedSubjectIds
      .map((id) => {
        const found = allSubjects.find((s: any) => (s.id || s._id) === id);
        if (found) return found;
        const rawHandled = member.handledSubjects || member.handledCategories || [];
        const rawFound = Array.isArray(rawHandled)
          ? rawHandled.find((s: any) => (s.id || s._id) === id)
          : null;
        if (rawFound && typeof rawFound === "object") return rawFound;
        return null;
      })
      .filter(Boolean);
  }, [assignedSubjectIds, allSubjects, member.handledSubjects, member.handledCategories]);

  // Filter subjects for the assignment dialog
  const filteredSubjects = useMemo(() => {
    if (!searchQuery.trim()) return allSubjects;
    const query = searchQuery.toLowerCase().trim();
    return allSubjects.filter(
      (s: any) =>
        s.name?.toLowerCase().includes(query) ||
        s.code?.toLowerCase().includes(query)
    );
  }, [allSubjects, searchQuery]);

  const handleOpenEdit = () => {
    setSelectedSubjectIds([...assignedSubjectIds]);
    setSearchQuery("");
    setIsEditSubjectsOpen(true);
  };

  const handleSaveSubjects = async () => {
    const nextIds = [...selectedSubjectIds];
    // Optimistic local update for instantaneous UI reflection
    setAssignedSubjectIds(nextIds);
    setIsEditSubjectsOpen(false);

    try {
      await updateSubjectsMutation.mutateAsync({
        id: member.id,
        categoryIds: nextIds,
        subjectIds: nextIds,
      });
      onSubjectsUpdated?.(nextIds);
      showFeedback.success("Handled subjects updated successfully");
    } catch {
      setAssignedSubjectIds(extractSubjectIds(member));
      showFeedback.error("Failed to update subjects");
    }
  };

  const handleConfirmRemove = async () => {
    if (!subjectToRemove) return;
    const targetId = subjectToRemove.id || subjectToRemove._id;
    const nextIds = assignedSubjectIds.filter((id) => id !== targetId);
    const removedName = subjectToRemove.name || "Subject";

    // Immediate reactive local update
    setAssignedSubjectIds(nextIds);
    setSubjectToRemove(null);

    try {
      await updateSubjectsMutation.mutateAsync({
        id: member.id,
        categoryIds: nextIds,
        subjectIds: nextIds,
      });
      onSubjectsUpdated?.(nextIds);
      showFeedback.success(`Removed ${removedName} from handled subjects`);
    } catch {
      setAssignedSubjectIds(extractSubjectIds(member));
      showFeedback.error("Failed to remove subject");
    }
  };

  const toggleSubjectSelection = (subjectId: string) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const handleSelectAll = () => {
    setSelectedSubjectIds(allSubjects.map((s: any) => s.id));
  };

  const handleClearAll = () => {
    setSelectedSubjectIds([]);
  };

  if (!isTeacher) {
    return (
      <div className="p-4 sm:p-5 rounded-md bg-primary/5 border border-primary/20 flex items-start gap-3.5 min-w-0">
        <div className="p-2.5 rounded-md bg-primary/10 text-primary border border-primary/20 shrink-0">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </div>
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-xs font-bold text-foreground">
              All Subjects & Categories (Global Oversight)
            </h4>
            <Badge variant="outline">
              Auto-Handled
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            As a <strong className="text-foreground">{roleLabel}</strong>, this account automatically oversees all examination subjects, question banks, and modules across the entire curriculum. Manual subject category assignments apply exclusively to Teacher roles.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Frame className="border border-border rounded-md bg-card overflow-hidden p-0 gap-0">
        <FrameHeader className="border-b border-border/60 pb-3 flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FrameTitle className="text-xs font-semibold flex items-center gap-2 min-w-0">
              <BookOpen className="size-4 text-primary shrink-0" aria-hidden="true" />
              <span className="truncate">Handled Subjects</span>
            </FrameTitle>
            {handledCategories.length > 0 && (
              <Badge variant="outline" className="shrink-0">
                {handledCategories.length}
              </Badge>
            )}
          </div>
          {canManageCategories && (
            <Button
              type="button"
              onClick={handleOpenEdit}
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs font-semibold cursor-pointer shrink-0"
            >
              <Edit3 className="size-3.5" aria-hidden="true" />
              <span>Edit Subjects</span>
            </Button>
          )}
        </FrameHeader>

        <FramePanel className="p-0">
          {isSubjectsLoading ? (
            <div className="p-4 space-y-2">
              <Skeleton className="h-12 w-full rounded-md" />
              <Skeleton className="h-12 w-full rounded-md" />
            </div>
          ) : handledCategories.length > 0 ? (
            <div className="divide-y divide-border">
              {handledCategories.map((cat: any) => {
                const detailedCat =
                  allSubjects.find((s: any) => (s.id || s._id) === (cat.id || cat._id)) || cat;
                const IconComp = getCategoryIcon(
                  detailedCat.icon,
                  detailedCat.name
                );
                const questionsCount =
                  detailedCat._count?.questions ??
                  detailedCat.questionCount ??
                  null;
                const modulesCount =
                  detailedCat._count?.modules ??
                  detailedCat.moduleCount ??
                  null;

                return (
                  <div
                    key={detailedCat.id || detailedCat._id}
                    onClick={() => {
                      const subjectId = detailedCat.id || detailedCat._id;
                      if (subjectId) {
                        onCloseSheet();
                        navigate(`/subject-management/${subjectId}`);
                      }
                    }}
                    className="flex items-center justify-between gap-2 sm:gap-3 p-3.5 sm:p-4 hover:bg-muted/40 transition-colors cursor-pointer group min-w-0"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="size-9 rounded-md bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                        <IconComp className="size-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                          {detailedCat.name}
                        </p>
                        {/* <div className="flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
                          <span>Subject</span>
                          {questionsCount !== null && (
                            <>
                              <span aria-hidden="true">&bull;</span>
                              <span>{questionsCount} Questions</span>
                            </>
                          )}
                          {modulesCount !== null && (
                            <>
                              <span aria-hidden="true">&bull;</span>
                              <span>{modulesCount} Modules</span>
                            </>
                          )}
                        </div> */}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge
                        variant="success-light"
                        className="hidden sm:inline-flex"
                      >
                        Assigned
                      </Badge>
                      {canManageCategories && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSubjectToRemove(detailedCat);
                          }}
                          className="text-muted-foreground hover:text-destructive cursor-pointer"
                          aria-label={`Remove ${detailedCat.name}`}
                          title={`Remove ${detailedCat.name}`}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        className="text-muted-foreground group-hover:text-foreground cursor-pointer"
                        aria-label={`View ${detailedCat.name}`}
                      >
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia>
                    <BookOpen className="size-8 text-muted-foreground/50" aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle>No Subjects Assigned</EmptyTitle>
                  <EmptyDescription>
                    This teacher currently has no assigned subject categories.
                  </EmptyDescription>
                </EmptyHeader>
                {canManageCategories && (
                  <Button
                    type="button"
                    onClick={handleOpenEdit}
                    size="sm"
                    className="gap-1.5 cursor-pointer text-xs font-semibold"
                  >
                    <Edit3 className="size-3.5" aria-hidden="true" />
                    <span>Assign Subjects</span>
                  </Button>
                )}
              </Empty>
            </div>
          )}
        </FramePanel>
      </Frame>

      {/* Edit / Assign Subjects Dialog */}
      <AlertDialog
        open={isEditSubjectsOpen}
        onOpenChange={setIsEditSubjectsOpen}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center justify-between">
              <AlertDialogTitle>Assign Handled Subjects</AlertDialogTitle>
              <Badge variant="outline">
                {selectedSubjectIds.length} of {allSubjects.length} selected
              </Badge>
            </div>
            <AlertDialogDescription>
              Select the licensure examination subjects that {member.name} can
              manage, author questions for, and monitor.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2">
            <div className="relative">
              <Search
                className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none"
                aria-hidden="true"
              />
              <Input
                type="text"
                placeholder="Search subjects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-xs h-8"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
              <span>
                {filteredSubjects.length} subject
                {filteredSubjects.length === 1 ? "" : "s"} found
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-xs text-primary hover:underline cursor-pointer"
                >
                  Select all
                </button>
                <span aria-hidden="true">&bull;</span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            </div>

            <ScrollArea className="max-h-60 border border-border rounded-md p-2">
              <div className="space-y-1">
                {filteredSubjects.length > 0 ? (
                  filteredSubjects.map((subject: any) => {
                    const isChecked = selectedSubjectIds.includes(subject.id);
                    return (
                      <button
                        key={subject.id}
                        type="button"
                        onClick={() => toggleSubjectSelection(subject.id)}
                        className={cn(
                          "w-full flex items-center justify-between gap-2 p-2 rounded-md text-xs font-medium transition-colors text-left cursor-pointer min-w-0",
                          isChecked
                            ? "bg-primary/10 text-primary"
                            : "hover:bg-muted text-foreground"
                        )}
                      >
                        <span className="truncate min-w-0 flex-1">{subject.name}</span>
                        {isChecked && (
                          <Check className="size-4 shrink-0 text-primary" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <p className="p-4 text-center text-xs text-muted-foreground">
                    No subjects found matching &ldquo;{searchQuery}&rdquo;
                  </p>
                )}
              </div>
            </ScrollArea>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel
              type="button"
              className="cursor-pointer"
              disabled={updateSubjectsMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handleSaveSubjects();
              }}
              disabled={updateSubjectsMutation.isPending}
              className="cursor-pointer"
            >
              {updateSubjectsMutation.isPending ? "Saving..." : "Save Subjects"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Remove Single Subject Confirmation Dialog */}
      <AlertDialog
        open={Boolean(subjectToRemove)}
        onOpenChange={(open) => !open && setSubjectToRemove(null)}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Handled Subject</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <strong className="text-foreground">
                {subjectToRemove?.name}
              </strong>{" "}
              from {member.name}&apos;s handled subjects? They will no longer be
              able to author questions or manage modules for this subject.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              type="button"
              disabled={updateSubjectsMutation.isPending}
              className="cursor-pointer"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              type="button"
              disabled={updateSubjectsMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                handleConfirmRemove();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-pointer"
            >
              {updateSubjectsMutation.isPending ? "Removing..." : "Remove Subject"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
