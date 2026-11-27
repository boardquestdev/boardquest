import { createElement, useId, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { Badge } from "@/components/reui/badge";
import { Frame, FramePanel } from "@/components/reui/frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { AlertTriangle, Loader2, Users } from "lucide-react";
import type { SubjectTrackItem } from "../types/encodingTracker.types";
import { useUpsertSubjectQuotaMutation } from "../api/useEncodingTracker";
import { showFeedback } from "@/components/modal";
import { getCategoryIcon } from "@/features/subjects";

export interface SetSubjectQuotaModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: SubjectTrackItem | null;
}

interface SubjectQuotaDraft {
  key: string;
  totalQuota: number;
  deadline: string;
  notes: string;
  allowOverQuota: boolean;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    typeof (err as { response?: { data?: { message?: unknown } } }).response
      ?.data?.message === "string"
  ) {
    return (err as { response: { data: { message: string } } }).response.data
      .message;
  }
  return fallback;
}

export function SetSubjectQuotaModal({
  isOpen,
  onClose,
  subject,
}: SetSubjectQuotaModalProps) {
  const quotaInputId = useId();
  const deadlineInputId = useId();
  const notesInputId = useId();
  const overQuotaId = useId();

  const [draft, setDraft] = useState<SubjectQuotaDraft | null>(null);
  const upsertMutation = useUpsertSubjectQuotaMutation();

  if (!subject) return null;

  const handlerCount = subject.assignedTeachers.length;
  const minAllowedQuota = Math.max(1, handlerCount);
  const targetKey = `${subject.id}-${subject.targetCount}-${subject.earliestDeadline ?? ""}-${subject.allowOverQuota ?? false}`;

  const defaultTotalQuota =
    subject.targetCount > 0
      ? Math.max(minAllowedQuota, subject.targetCount)
      : Math.max(minAllowedQuota, handlerCount * 50 || 100);
  const defaultDeadline = subject.earliestDeadline
    ? new Date(subject.earliestDeadline).toISOString().split("T")[0]
    : "";
  const defaultAllowOverQuota = subject.allowOverQuota ?? false;

  const activeDraft: SubjectQuotaDraft =
    draft && draft.key === targetKey
      ? draft
      : {
          key: targetKey,
          totalQuota: defaultTotalQuota,
          deadline: defaultDeadline,
          notes: "",
          allowOverQuota: defaultAllowOverQuota,
        };

  const { totalQuota, deadline, notes, allowOverQuota } = activeDraft;
  const updateDraft = (patch: Partial<Omit<SubjectQuotaDraft, "key">>) => {
    setDraft({
      ...activeDraft,
      ...patch,
      key: targetKey,
    });
  };

  const iconComp = getCategoryIcon(subject.subject.icon, subject.subject.name);
  const isInvalidMin = handlerCount > 0 && totalQuota < handlerCount;
  const perHandlerShare =
    handlerCount > 0 ? Math.floor(totalQuota / handlerCount) : 0;

  const handleClose = () => {
    setDraft(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (handlerCount === 0) {
      showFeedback.error(
        "Cannot set quota: No teacher handlers are currently assigned to this subject.",
      );
      return;
    }

    if (totalQuota < handlerCount) {
      showFeedback.error(
        `Target quota must be at least ${handlerCount} (at least 1 question per assigned handler).`,
      );
      return;
    }

    try {
      await upsertMutation.mutateAsync({
        subjectId: subject.id,
        totalTargetCount: Number(totalQuota),
        deadline: deadline ? new Date(deadline).toISOString() : null,
        notes: notes.trim() || undefined,
        schoolYear: subject.schoolYear,
        allowOverQuota,
      });

      showFeedback.success(
        `Subject quota of ${totalQuota} questions divided among ${handlerCount} handlers for ${subject.subject.name}!`,
      );
      handleClose();
    } catch (err: unknown) {
      showFeedback.error(
        getErrorMessage(err, "Failed to update subject authoring quota"),
      );
    }
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !upsertMutation.isPending) handleClose();
      }}
    >
      <SheetContent side="right" className="sm:max-w-lg">
        <SheetHeader className="border-b border-border">
          <div className="flex items-start gap-3 pr-8">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary/10 text-primary">
              {createElement(iconComp, {
                className: "size-4",
                "aria-hidden": true,
              })}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <SheetTitle className="tracking-tight">
                  Set Subject Quota
                </SheetTitle>
                <Badge variant="outline" className="tabular-nums">
                  {handlerCount} {handlerCount === 1 ? "handler" : "handlers"}
                </Badge>
              </div>
              <SheetDescription className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="truncate">{subject.subject.name}</span>
                {subject.schoolYear && (
                  <>
                    <span
                      aria-hidden="true"
                      className="size-1 shrink-0 rounded-full bg-muted-foreground/40"
                    />
                    <span className="tabular-nums">{subject.schoolYear}</span>
                  </>
                )}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col gap-4"
        >
          <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-4 px-4">
              {handlerCount === 0 ? (
                <Alert variant="destructive">
                  <AlertTriangle aria-hidden="true" />
                  <AlertTitle>No Handlers Assigned</AlertTitle>
                  <AlertDescription className="text-xs">
                    There are no teachers currently assigned to handle{" "}
                    <span className="font-medium text-foreground">
                      {subject.subject.name}
                    </span>
                    . Assign faculty instructors first before distributing an
                    authoring quota.
                  </AlertDescription>
                </Alert>
              ) : (
                <>
                  <FieldGroup>
                    <Field data-invalid={isInvalidMin || undefined}>
                      <div className="flex items-center justify-between gap-2">
                        <FieldLabel htmlFor={quotaInputId}>
                          Total Curriculum Quota
                        </FieldLabel>
                        <Badge variant="outline" className="tabular-nums">
                          Min {handlerCount}
                        </Badge>
                      </div>
                      <InputGroup>
                        <InputGroupInput
                          id={quotaInputId}
                          type="number"
                          min={handlerCount}
                          value={totalQuota || ""}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            updateDraft({
                              totalQuota: Number.isNaN(val) ? 0 : val,
                            });
                          }}
                          placeholder={`e.g. ${Math.max(handlerCount * 50, 100)}`}
                          aria-invalid={isInvalidMin}
                          className="tabular-nums"
                          required
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupText className="text-xs">
                            Questions
                          </InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>
                      {isInvalidMin ? (
                        <FieldError className="text-xs">
                          Minimum quota must be at least {handlerCount} (1 per
                          assigned handler).
                        </FieldError>
                      ) : (
                        <FieldDescription className="text-xs">
                          Divided evenly across {handlerCount} assigned{" "}
                          {handlerCount === 1 ? "handler" : "handlers"} (~
                          {perHandlerShare} questions each).
                        </FieldDescription>
                      )}
                    </Field>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor={deadlineInputId}>
                          Target Deadline
                        </FieldLabel>
                        <Input
                          id={deadlineInputId}
                          type="date"
                          value={deadline}
                          onChange={(e) =>
                            updateDraft({ deadline: e.target.value })
                          }
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor={notesInputId}>
                          Guideline Notes
                        </FieldLabel>
                        <Textarea
                          id={notesInputId}
                          rows={2}
                          value={notes}
                          onChange={(e) =>
                            updateDraft({ notes: e.target.value })
                          }
                          placeholder="e.g. Prioritize clinical bacteriology items"
                          className="min-h-16 resize-none"
                        />
                      </Field>
                    </div>
                  </FieldGroup>

                  <Frame spacing="sm">
                    <FramePanel>
                      <div className="flex items-center justify-between gap-3 p-3">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <FieldLabel
                            htmlFor={overQuotaId}
                            className="text-sm font-medium text-foreground"
                          >
                            Allow Over Quota
                          </FieldLabel>
                          <span className="text-xs text-muted-foreground">
                            Teachers can upload beyond their assigned limit
                          </span>
                        </div>
                        <Switch
                          id={overQuotaId}
                          checked={allowOverQuota}
                          onCheckedChange={(checked) =>
                            updateDraft({ allowOverQuota: checked })
                          }
                        />
                      </div>
                    </FramePanel>
                  </Frame>

                  {subject.assignedTeachers.length > 0 &&
                    totalQuota >= handlerCount && (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                            <Users
                              className="size-4 text-muted-foreground"
                              aria-hidden="true"
                            />
                            <span>Distribution Preview</span>
                          </div>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            ~{perHandlerShare} per handler
                          </span>
                        </div>

                        <Frame spacing="sm" stacked>
                          {subject.assignedTeachers.map((t) => {
                            const encoded = t.encodedCount;
                            const pct = Math.min(
                              100,
                              Math.round(
                                (encoded / Math.max(1, perHandlerShare)) * 100,
                              ),
                            );
                            const initials = t.teacher.name
                              .split(" ")
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase();

                            return (
                              <FramePanel key={t.teacher.id}>
                                <div className="flex items-center gap-3 p-3">
                                  <Avatar className="size-7 shrink-0 border border-border">
                                    <AvatarImage
                                      src={t.teacher.avatarUrl || undefined}
                                      alt={t.teacher.name}
                                    />
                                    <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                                      {initials}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="truncate text-sm font-medium text-foreground">
                                        {t.teacher.name}
                                      </span>
                                      <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                                        {encoded} / {perHandlerShare}
                                      </span>
                                    </div>
                                    <Progress
                                      value={pct}
                                      indicatorClassName={
                                        pct >= 100
                                          ? "bg-success"
                                          : t.isPastDeadline
                                            ? "bg-destructive"
                                            : undefined
                                      }
                                    />
                                  </div>
                                  <span className="w-9 shrink-0 text-right text-xs font-medium text-muted-foreground tabular-nums">
                                    {pct}%
                                  </span>
                                </div>
                              </FramePanel>
                            );
                          })}
                        </Frame>
                      </div>
                    )}
                </>
              )}
            </div>
          </ScrollArea>

          <SheetFooter className="border-t border-border sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClose}
              disabled={upsertMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              size="sm"
              disabled={
                upsertMutation.isPending || handlerCount === 0 || isInvalidMin
              }
            >
              {upsertMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  <span>Distributing...</span>
                </>
              ) : (
                <span className="tabular-nums">
                  Distribute Quota ({totalQuota})
                </span>
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export { SetSubjectQuotaModal as SetSubjectQuotaSheet };
export default SetSubjectQuotaModal;
