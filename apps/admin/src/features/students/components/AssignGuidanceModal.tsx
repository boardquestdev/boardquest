import { useState, useEffect, useMemo, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/reui/badge";
import {
  UserCheck,
  Send,
  Target,
  Calendar,
  BookOpen,
  Plus,
  X,
} from "lucide-react";
import { showFeedback } from "@/components/modal";
import { useSubjects } from "@/features/users";

export interface AssignGuidanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  student?: any;
  students?: any[];
  initialSubject?: string;
  initialReason?: string;
  onSuccess?: () => void;
}

export function AssignGuidanceModal({
  isOpen,
  onClose,
  student,
  students,
  initialSubject,
  initialReason,
  onSuccess,
}: AssignGuidanceModalProps) {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();
  const [selectedAdvisorId, setSelectedAdvisorId] = useState<string>("");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [isSubjectDropdownOpen, setIsSubjectDropdownOpen] = useState<boolean>(false);
  const subjectDropdownRef = useRef<HTMLDivElement>(null);
  const [reason, setReason] = useState<string>("");
  const [guidanceNotes, setGuidanceNotes] = useState<string>("");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        subjectDropdownRef.current &&
        !subjectDropdownRef.current.contains(event.target as Node)
      ) {
        setIsSubjectDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setIsSubjectDropdownOpen(false);
    }
  }, [isOpen]);

  // Remediation Drill Parameters State
  const [drillQuota, setDrillQuota] = useState<number>(50);
  const [targetAccuracy, setTargetAccuracy] = useState<number>(75);
  const [deadlinePreset, setDeadlinePreset] = useState<
    "7D" | "14D" | "30D" | "CUSTOM" | "NONE"
  >("7D");

  const computeDeadline = (preset: string) => {
    if (preset === "NONE") return "";
    const now = new Date();
    if (preset === "7D") now.setDate(now.getDate() + 7);
    else if (preset === "14D") now.setDate(now.getDate() + 14);
    else if (preset === "30D") now.setDate(now.getDate() + 30);
    return now.toISOString().split("T")[0];
  };

  const [deadlineDate, setDeadlineDate] = useState<string>(
    computeDeadline("7D")
  );

  const targetStudents =
    students && students.length > 0 ? students : student ? [student] : [];
  const isBulk = targetStudents.length > 1;

  useEffect(() => {
    if (initialSubject || initialReason) {
      if (initialSubject) setSelectedSubjects([initialSubject]);
      if (initialReason) setReason(initialReason);
      setDrillQuota(50);
      setTargetAccuracy(75);
      setDeadlinePreset("7D");
      setDeadlineDate(computeDeadline("7D"));
      return;
    }

    if (isBulk) {
      const failingCount = targetStudents.filter((s: any) => s.isFailing).length;
      const allFailingSubs = Array.from(
        new Set(
          targetStudents.flatMap((s: any) => s.failingSubjects || [])
        )
      );

      if (failingCount > 0) {
        setDrillQuota(50);
        setTargetAccuracy(75);
        setDeadlinePreset("7D");
        setDeadlineDate(computeDeadline("7D"));
        setSelectedSubjects(
          allFailingSubs.length > 0 ? allFailingSubs : ["Clinical Chemistry"]
        );
        setReason(
          `Cohort academic intervention: ${failingCount} student${
            failingCount > 1 ? "s" : ""
          } falling below the 75% licensure passing benchmark. Requires prioritized remedial advising and targeted drills.`
        );
      } else {
        setDrillQuota(30);
        setTargetAccuracy(75);
        setDeadlinePreset("7D");
        setDeadlineDate(computeDeadline("7D"));
        setSelectedSubjects(["Clinical Chemistry"]);
        setReason(
          "Cohort referral for board licensure examination guidance and academic counseling."
        );
      }
    } else if (targetStudents.length === 1) {
      const single = targetStudents[0];
      if (
        single.isFailing ||
        (single.avgAccuracy !== undefined && single.avgAccuracy < 75)
      ) {
        const weakSubs =
          single.failingSubjects && single.failingSubjects.length > 0
            ? single.failingSubjects
            : single.calendarPace?.activeSubject
            ? [single.calendarPace.activeSubject]
            : ["Clinical Chemistry"];
        setDrillQuota(50);
        setTargetAccuracy(75);
        setDeadlinePreset("7D");
        setDeadlineDate(computeDeadline("7D"));
        setSelectedSubjects(weakSubs);
        setReason(
          `Academic Failure Alert: Student scored ${
            single.avgAccuracy ?? 0
          }% accuracy (below 75% licensure benchmark across ${
            single.totalExamsTaken || 1
          } exams), with critical weakness in ${weakSubs.join(
            ", "
          )}. Requires immediate remedial intervention.`
        );
      } else if (
        single.calendarPace?.status === "CRITICAL" ||
        single.calendarPace?.status === "BEHIND"
      ) {
        setDrillQuota(35);
        setTargetAccuracy(75);
        setDeadlinePreset("7D");
        setDeadlineDate(computeDeadline("7D"));
        setSelectedSubjects(
          single.calendarPace.activeSubject
            ? [single.calendarPace.activeSubject]
            : ["Clinical Chemistry"]
        );
        setReason(
          `Pacing Alert: Student is ${Math.abs(
            single.calendarPace.lagPercent
          )}% behind schedule for ${
            single.calendarPace.activeSubject || "their study milestones"
          }. Requires pacing intervention.`
        );
      } else if (single.engagement?.status === "DORMANT") {
        setDrillQuota(30);
        setTargetAccuracy(75);
        setDeadlinePreset("7D");
        setDeadlineDate(computeDeadline("7D"));
        setSelectedSubjects(["General Academic Support"]);
        setReason(
          `Engagement Alert: Student has been dormant with no active drills for ${single.engagement.daysSinceLastActive} days. Requires re-engagement advising.`
        );
      } else {
        setDrillQuota(30);
        setTargetAccuracy(75);
        setDeadlinePreset("7D");
        setDeadlineDate(computeDeadline("7D"));
        setSelectedSubjects(["Clinical Chemistry"]);
        setReason("Manual referral for board licensure examination guidance.");
      }
    }
  }, [students, student, isBulk]);

  const { data: advisors = [], isLoading: isLoadingAdvisors } = useQuery({
    queryKey: ["advisorsList", "TEACHER", "ACTIVE"],
    queryFn: async () => {
      const res = await axiosPrivate.get("/faculty", {
        params: {
          role: "TEACHER",
          status: "ACTIVE",
          excludeExternal: true,
          limit: 100,
        },
      });
      const list = res.data?.data?.faculties || res.data?.data?.users || [];
      return list.filter((adv: any) => {
        const role = String(adv.role || "").toUpperCase().trim();
        const isAccountActive =
          adv.accountStatus === "ACTIVE" ||
          (adv.accountStatus !== "DEACTIVATED" && adv.isActive !== false);
        return role === "TEACHER" && isAccountActive;
      });
    },
  });

  const { data: categories = [] } = useSubjects();

  const fallbackCategories = useMemo(
    () => [
      "Clinical Chemistry",
      "Microbiology & Parasitology",
      "Hematology",
      "Clinical Microscopy",
      "Blood Banking & Serology",
      "Histopathologic Techniques & MT Laws",
    ],
    []
  );

  const availableSubjectOptions = useMemo(() => {
    const list: string[] = [];
    if (Array.isArray(categories) && categories.length > 0) {
      categories.forEach((cat: any) => {
        const name = cat.name || cat;
        if (
          typeof name === "string" &&
          name.trim() &&
          !list.includes(name.trim())
        ) {
          list.push(name.trim());
        }
      });
    }
    selectedSubjects.forEach((s) => {
      if (s && !list.includes(s)) list.push(s);
    });
    if (list.length === 0) {
      return fallbackCategories;
    }
    return list;
  }, [categories, selectedSubjects, fallbackCategories]);

  const unselectedSubjects = useMemo(() => {
    return availableSubjectOptions.filter((s) => !selectedSubjects.includes(s));
  }, [availableSubjectOptions, selectedSubjects]);

  const failingSubjectsList = useMemo(() => {
    return Array.from(
      new Set(
        targetStudents.flatMap((s: any) => s.failingSubjects || [])
      )
    );
  }, [targetStudents]);

  const handleToggleSubject = (subjectName: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subjectName)
        ? prev.filter((s) => s !== subjectName)
        : [...prev, subjectName]
    );
  };

  const handleSelectAllSubjects = () => {
    setSelectedSubjects([...availableSubjectOptions]);
  };

  const handleClearSubjects = () => {
    setSelectedSubjects([]);
  };

  const handleSelectFailingSubjects = () => {
    if (failingSubjectsList.length > 0) {
      setSelectedSubjects(failingSubjectsList);
    }
  };

  const assignMutation = useMutation({
    mutationFn: async () => {
      const formattedDeadline = deadlineDate
        ? new Date(`${deadlineDate}T23:59:59.999Z`).toISOString()
        : undefined;
      const resolvedSubjectCategory =
        selectedSubjects.length > 0
          ? selectedSubjects.join(", ")
          : "General Academic Support";

      if (isBulk) {
        const res = await axiosPrivate.post("/guidance/bulk", {
          studentIds: targetStudents.map((s: any) => s.id),
          advisorId: selectedAdvisorId,
          subjectCategory: resolvedSubjectCategory,
          subjectCategories: selectedSubjects,
          reason,
          guidanceNotes,
          drillQuota,
          targetAccuracy,
          deadline: formattedDeadline,
        });
        return res.data;
      } else {
        const res = await axiosPrivate.post("/guidance", {
          studentId: targetStudents[0]?.id,
          advisorId: selectedAdvisorId,
          subjectCategory: resolvedSubjectCategory,
          subjectCategories: selectedSubjects,
          reason,
          guidanceNotes,
          drillQuota,
          targetAccuracy,
          deadline: formattedDeadline,
        });
        return res.data;
      }
    },
    onSuccess: () => {
      if (isBulk) {
        showFeedback.success(
          `Assigned ${targetStudents.length} students to advisor for guidance!`
        );
      } else {
        showFeedback.success(
          `Assigned ${
            targetStudents[0]?.name || "student"
          } to advisor for guidance!`
        );
      }
      queryClient.invalidateQueries({ queryKey: ["guidanceAssignments"] });
      queryClient.invalidateQueries({ queryKey: ["failingStudents"] });
      queryClient.invalidateQueries({ queryKey: ["students"] });
      onSuccess?.();
      onClose();
    },
    onError: (err: any) => {
      showFeedback.error(
        err?.response?.data?.message || "Failed to assign student for guidance."
      );
    },
  });

  if (targetStudents.length === 0) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl lg:max-w-3xl sm:w-[680px] lg:w-[760px] p-0 flex flex-col gap-0 border-l border-border bg-background"
      >
        {/* Sheet Header */}
        <SheetHeader className="p-5 border-b border-border/80 bg-muted/20 flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-3 pr-6">
            <div className="size-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <UserCheck className="size-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <SheetTitle className="text-sm font-semibold text-foreground truncate">
                {isBulk
                  ? `Bulk Assign Guidance (${targetStudents.length} Students)`
                  : "Assign Advisor Guidance & Referral"}
              </SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                {isBulk ? (
                  <>
                    Assign{" "}
                    <strong className="text-foreground">
                      {targetStudents.length} selected students
                    </strong>{" "}
                    to an active teacher for counseling.
                  </>
                ) : (
                  <>
                    Assign student{" "}
                    <span className="font-semibold text-foreground">
                      {targetStudents[0]?.name}
                    </span>{" "}
                    ({targetStudents[0]?.email}) to an active teacher.
                  </>
                )}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Scrollable Form Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs font-sans">
          {/* Bulk Selected Students List */}
          {isBulk && (
            <div className="flex flex-col gap-1.5 pb-3 border-b border-border/60">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Selected Students ({targetStudents.length}):
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {targetStudents.map((st: any) => (
                  <Badge
                    key={st.id}
                    variant="outline"
                    className="text-xs font-medium gap-1"
                  >
                    <span className="font-semibold">{st.name}</span>
                    <span className="text-muted-foreground">({st.email})</span>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Advisor Selector */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">
              Select Advisor (Teacher) <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedAdvisorId || undefined}
              onValueChange={setSelectedAdvisorId}
              disabled={isLoadingAdvisors || advisors.length === 0}
            >
              <SelectTrigger size="sm" className="w-full text-xs h-9 bg-card border-border cursor-pointer">
                <SelectValue
                  placeholder={
                    isLoadingAdvisors
                      ? "-- Loading active teachers... --"
                      : advisors.length === 0
                      ? "-- No active teachers available --"
                      : "-- Select Advisor (Teacher) --"
                  }
                />
              </SelectTrigger>
              <SelectContent position="popper" className="z-[70] max-h-60 text-xs">
                {advisors.map((adv: any) => (
                  <SelectItem key={adv.id} value={adv.id} className="text-xs cursor-pointer">
                    {adv.name} (TEACHER) • {adv.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {advisors.length === 0 && !isLoadingAdvisors && (
              <p className="text-[11px] text-destructive font-medium">
                No active faculty members with the Teacher role found to assign.
              </p>
            )}
          </div>

          {/* Target Subject Domain(s) Focus */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Label className="text-xs font-semibold flex items-center gap-1.5">
                  <BookOpen className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Target Subject Domain(s)</span>
                  <span className="text-destructive">*</span>
                </Label>
                {selectedSubjects.length > 0 && (
                  <Badge variant="outline" className="text-[10px] font-mono">
                    {selectedSubjects.length} selected
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                {failingSubjectsList.length > 0 && (
                  <Button
                    variant="ghost"
                    size="xs"
                    type="button"
                    onClick={handleSelectFailingSubjects}
                    className="h-auto p-0 text-[11px] font-semibold text-destructive hover:underline cursor-pointer hover:bg-transparent"
                  >
                    Failing Only ({failingSubjectsList.length})
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="xs"
                  type="button"
                  onClick={handleSelectAllSubjects}
                  className="h-auto p-0 text-[11px] font-medium text-primary hover:underline cursor-pointer hover:bg-transparent"
                >
                  Select All
                </Button>
                {selectedSubjects.length > 0 && (
                  <Button
                    variant="ghost"
                    size="xs"
                    type="button"
                    onClick={handleClearSubjects}
                    className="h-auto p-0 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer hover:bg-transparent"
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>

            {/* Pill Container with Add More Pill Button */}
            <div
              ref={subjectDropdownRef}
              className={`relative flex flex-wrap items-center gap-1.5 min-h-9 p-1.5 rounded-md border bg-card transition-colors ${
                selectedSubjects.length === 0
                  ? "border-destructive/60 bg-destructive/5"
                  : "border-border"
              }`}
            >
              {selectedSubjects.map((sub) => {
                const isFailing = failingSubjectsList.includes(sub);
                return (
                  <Badge
                    key={sub}
                    variant={isFailing ? "destructive-light" : "primary-light"}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium"
                  >
                    {isFailing && (
                      <span
                        className="size-1.5 rounded-full bg-destructive shrink-0"
                        title="Student failing subject"
                      />
                    )}
                    <span className="truncate max-w-[200px]">{sub}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleSubject(sub)}
                      className="p-0.5 -mr-1 size-3.5 rounded-full hover:bg-foreground/15 text-current/70 hover:text-current transition-colors cursor-pointer inline-flex items-center justify-center"
                      title={`Remove ${sub}`}
                    >
                      <X className="size-2.5" strokeWidth={2.5} />
                    </button>
                  </Badge>
                );
              })}

              {/* Add More Pill Button & Floating Popover */}
              <div className="relative inline-flex">
                <Button
                  variant="outline"
                  size="xs"
                  type="button"
                  onClick={() => setIsSubjectDropdownOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border border-dashed border-primary/50 text-primary bg-primary/5 hover:bg-primary/15 transition-colors cursor-pointer h-auto"
                >
                  <Plus className="size-3" strokeWidth={2.5} aria-hidden="true" />
                  <span>
                    {selectedSubjects.length === 0 ? "Add Subject" : "Add More"}
                  </span>
                </Button>

                {/* Popover list of unselected subjects */}
                {isSubjectDropdownOpen && (
                  <div className="absolute left-0 top-full mt-1.5 z-50 w-72 rounded-md border border-border bg-popover text-popover-foreground shadow-xl p-2 space-y-1.5 animate-in fade-in-0 zoom-in-95 duration-100">
                    <div className="flex items-center justify-between pb-1 border-b border-border/80 text-[11px] px-1">
                      <span className="font-semibold text-muted-foreground">
                        {unselectedSubjects.length === 0
                          ? "All Subjects Added"
                          : "Add Subject Domain"}
                      </span>
                      {unselectedSubjects.length > 1 && (
                        <Button
                          variant="ghost"
                          size="xs"
                          type="button"
                          onClick={() => {
                            setSelectedSubjects([...availableSubjectOptions]);
                            setIsSubjectDropdownOpen(false);
                          }}
                          className="h-auto p-0 text-primary hover:underline font-medium cursor-pointer hover:bg-transparent"
                        >
                          Add All ({unselectedSubjects.length})
                        </Button>
                      )}
                    </div>

                    <div className="max-h-52 overflow-y-auto space-y-0.5 pr-0.5">
                      {unselectedSubjects.length === 0 ? (
                        <p className="py-3 text-center text-xs text-muted-foreground">
                          All available subjects are already added.
                        </p>
                      ) : (
                        unselectedSubjects.map((sub) => {
                          const isFailing = failingSubjectsList.includes(sub);
                          return (
                            <Button
                              key={sub}
                              variant="ghost"
                              type="button"
                              onClick={() => {
                                setSelectedSubjects((prev) => [...prev, sub]);
                              }}
                              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-left text-xs hover:bg-muted text-foreground transition-colors cursor-pointer group h-auto font-normal"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <Plus
                                  className="size-3 text-muted-foreground group-hover:text-primary shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="truncate">{sub}</span>
                              </div>
                              {isFailing && (
                                <Badge
                                  variant="destructive-light"
                                  className="text-[9px] px-1 py-0 h-4 font-semibold uppercase shrink-0"
                                >
                                  Failing
                                </Badge>
                              )}
                            </Button>
                          );
                        })
                      )}
                    </div>

                    <div className="pt-1.5 border-t border-border/80 flex items-center justify-between px-1 text-[11px] text-muted-foreground">
                      <span>
                        {selectedSubjects.length} of{" "}
                        {availableSubjectOptions.length} added
                      </span>
                      <Button
                        variant="default"
                        size="xs"
                        type="button"
                        onClick={() => setIsSubjectDropdownOpen(false)}
                        className="px-2.5 py-0.5 text-xs font-semibold cursor-pointer h-6"
                      >
                        Done
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {selectedSubjects.length === 0 && (
              <p className="text-[11px] text-destructive font-medium">
                Please add at least one subject domain for remedial guidance.
              </p>
            )}
          </div>

          {/* Remediation Drill Parameters (Clean section, no cards) */}
          <div className="space-y-3 pt-3 border-t border-border/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Target className="size-3.5 text-primary" aria-hidden="true" />
                <span className="text-xs font-semibold text-foreground">
                  Remediation Drill Parameters
                </span>
              </div>
              <Badge variant="outline" className="text-[10px] font-medium">
                Milestone Targets
              </Badge>
            </div>

            {/* Drill Quota (Question Volume) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-foreground">
                  Target Drill Quota (Questions)
                </Label>
                <span className="text-xs font-semibold font-mono tabular-nums text-primary">
                  {drillQuota} Questions
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[25, 50, 75, 100].map((q) => (
                  <Button
                    key={q}
                    variant={drillQuota === q ? "default" : "outline"}
                    size="sm"
                    type="button"
                    onClick={() => setDrillQuota(q)}
                    className="h-7 px-2.5 text-xs font-medium cursor-pointer"
                  >
                    {q} Qs {q === 50 && "⚡ (Rec)"}
                  </Button>
                ))}
                <div className="flex items-center gap-1.5 ml-auto">
                  <span className="text-[11px] text-muted-foreground">Custom:</span>
                  <Input
                    type="number"
                    min={5}
                    max={500}
                    value={drillQuota}
                    onChange={(e) =>
                      setDrillQuota(
                        Math.max(5, Math.min(500, Number(e.target.value) || 25))
                      )
                    }
                    className="w-16 h-7 text-xs font-semibold text-center bg-card border-border/80 rounded-md tabular-nums"
                  />
                </div>
              </div>
            </div>

            {/* Target Passing Threshold (%) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-foreground">
                  Target Passing Threshold
                </Label>
                <span className="text-xs font-semibold text-success font-mono tabular-nums">
                  ≥ {targetAccuracy}%
                  {targetAccuracy === 75 && " (PRC Board Benchmark)"}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Slider
                  min={60}
                  max={95}
                  step={5}
                  value={[targetAccuracy]}
                  onValueChange={(val) => setTargetAccuracy(val[0])}
                  className="flex-1"
                />
                <span className="text-xs font-mono font-semibold w-10 text-right text-foreground tabular-nums">
                  {targetAccuracy}%
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground px-0.5">
                <span>60% Min Standard</span>
                <span className="text-success font-semibold">
                  75% Licensure Pass
                </span>
                <span>95% Mastery</span>
              </div>
            </div>

            {/* Target Completion Deadline */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-foreground flex items-center gap-1">
                  <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>Target Completion Deadline</span>
                </Label>
                {deadlineDate && (
                  <span className="text-xs text-muted-foreground font-mono tabular-nums">
                    Target:{" "}
                    {new Date(deadlineDate).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { label: "7 Days", key: "7D" },
                  { label: "14 Days", key: "14D" },
                  { label: "30 Days", key: "30D" },
                  { label: "No Deadline", key: "NONE" },
                ].map((item) => (
                  <Button
                    key={item.key}
                    variant={deadlinePreset === item.key ? "default" : "outline"}
                    size="sm"
                    type="button"
                    onClick={() => {
                      setDeadlinePreset(item.key as any);
                      setDeadlineDate(computeDeadline(item.key));
                    }}
                    className="h-7 px-2.5 text-xs font-medium cursor-pointer"
                  >
                    {item.label}
                  </Button>
                ))}
                <Input
                  type="date"
                  value={deadlineDate}
                  onChange={(e) => {
                    setDeadlineDate(e.target.value);
                    setDeadlinePreset("CUSTOM");
                  }}
                  className="w-36 h-7 text-xs bg-card border-border/80 rounded-md ml-auto"
                />
              </div>
            </div>
          </div>

          {/* Reason / Referral Trigger */}
          <div className="space-y-1.5 pt-3 border-t border-border/60">
            <Label className="text-xs font-semibold">
              Reason / Referral Trigger <span className="text-destructive">*</span>
            </Label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Score below 75% passing threshold in Clinical Chemistry"
              className="text-xs h-9 bg-card border-border rounded-md"
            />
          </div>

          {/* Initial Guidance Instructions */}
          <div className="space-y-1.5 pt-3 border-t border-border/60">
            <Label className="text-xs font-semibold">
              Initial Guidance Instructions & Recommended Action
            </Label>
            <Textarea
              placeholder="Detail specific recommended remedial actions (e.g. mandatory review sessions, flashcard drill reassessment)..."
              value={guidanceNotes}
              onChange={(e) => setGuidanceNotes(e.target.value)}
              rows={3}
              className="text-xs bg-card border-border rounded-md resize-none"
            />
          </div>
        </div>

        {/* Sheet Footer */}
        <SheetFooter className="p-4 border-t border-border/80 bg-muted/20 flex flex-row items-center justify-end gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-8 px-3 text-xs cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => assignMutation.mutate()}
            disabled={
              !selectedAdvisorId ||
              selectedSubjects.length === 0 ||
              !reason.trim() ||
              assignMutation.isPending
            }
            className="h-8 px-3 text-xs font-semibold cursor-pointer gap-1.5 shadow-2xs"
          >
            {assignMutation.isPending ? (
              <span className="inline-block animate-spin border-2 border-current border-t-transparent rounded-full size-3.5" />
            ) : (
              <>
                <Send className="size-3.5" aria-hidden="true" />
                <span>
                  {isBulk
                    ? `Assign Guidance (${targetStudents.length} Students)`
                    : "Assign Guidance Advisor"}
                </span>
              </>
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default AssignGuidanceModal;
