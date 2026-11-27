import { useId, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/reui/badge";
import { Frame, FramePanel } from "@/components/reui/frame";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Bell, CheckCircle2, Loader2, Send, Users } from "lucide-react";
import type { SubjectTrackItem } from "../types/encodingTracker.types";
import { useSendBulkTeacherNudgesMutation } from "../api/useEncodingTracker";
import { showFeedback } from "@/components/modal";

export interface NudgeSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: SubjectTrackItem | null;
  schoolYear?: string;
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

export function NudgeSubjectModal({
  isOpen,
  onClose,
  subject,
  schoolYear,
}: NudgeSubjectModalProps) {
  const messageId = useId();
  const [draft, setDraft] = useState<{ key: string; value: string } | null>(
    null,
  );
  const bulkNudgeMutation = useSendBulkTeacherNudgesMutation();

  if (!subject) return null;

  const targetKey = `${subject.id}-${subject.remainingCount}`;
  const defaultMessage = `Hi, this is a reminder from the Academic Team regarding ${subject.subject.name}. You have question authoring quotas to complete (${subject.remainingCount} questions remaining across the subject). Please log in to your question bank to continue authoring your assigned items.`;
  const customMessage =
    draft && draft.key === targetKey ? draft.value : defaultMessage;
  const trimmedMessage = customMessage.trim();

  const incompleteHandlers = subject.assignedTeachers.filter(
    (t) => t.status !== "COMPLETED",
  );
  const targetCountToNudge = incompleteHandlers.length;

  const handleClose = () => {
    setDraft(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (targetCountToNudge === 0) {
      showFeedback.info(
        "All handlers for this subject have already completed their authoring quotas!",
      );
      handleClose();
      return;
    }

    if (!trimmedMessage) {
      showFeedback.error("Please enter a notification message.");
      return;
    }

    try {
      const res = await bulkNudgeMutation.mutateAsync({
        subjectId: subject.id,
        schoolYear: schoolYear || subject.schoolYear,
        customMessage: trimmedMessage,
      });

      showFeedback.success(
        `Reminders successfully dispatched to ${res?.data?.totalNudged || targetCountToNudge} teacher handlers for ${subject.subject.name}!`,
      );
      handleClose();
    } catch (err: unknown) {
      showFeedback.error(
        getErrorMessage(err, "Failed to dispatch subject reminders"),
      );
    }
  };

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !bulkNudgeMutation.isPending) handleClose();
      }}
    >
      <SheetContent side="right" className="sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <div className="flex items-start gap-3 pr-8">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-warning/25 bg-warning/10 text-warning-foreground dark:text-warning">
              <Bell className="size-4" aria-hidden="true" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <SheetTitle className="tracking-tight">
                  Nudge Subject Handlers
                </SheetTitle>
                <Badge variant="outline" className="tabular-nums">
                  {targetCountToNudge}
                </Badge>
              </div>
              <SheetDescription className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="truncate">{subject.subject.name}</span>
                <span
                  aria-hidden="true"
                  className="size-1 shrink-0 rounded-full bg-muted-foreground/40"
                />
                <span className="tabular-nums">
                  {targetCountToNudge} incomplete{" "}
                  {targetCountToNudge === 1 ? "handler" : "handlers"}
                </span>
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
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <Users
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">
                      Recipients ({targetCountToNudge})
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {subject.remainingCount} questions remaining
                  </span>
                </div>

                {incompleteHandlers.length === 0 ? (
                  <Frame spacing="sm">
                    <FramePanel>
                      <Empty className="border-0 p-4">
                        <EmptyHeader>
                          <EmptyMedia variant="icon">
                            <CheckCircle2 aria-hidden="true" />
                          </EmptyMedia>
                          <EmptyTitle>All Quotas Completed</EmptyTitle>
                          <EmptyDescription className="text-xs">
                            All teachers for this subject have completed their
                            quotas.
                          </EmptyDescription>
                        </EmptyHeader>
                      </Empty>
                    </FramePanel>
                  </Frame>
                ) : (
                  <Frame spacing="sm" stacked>
                    {incompleteHandlers.map((t) => {
                      const initials = t.teacher.name
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase();

                      return (
                        <FramePanel key={t.id}>
                          <div className="flex items-center justify-between gap-3 p-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <Avatar className="size-7 shrink-0 border border-border">
                                <AvatarImage
                                  src={t.teacher.avatarUrl || undefined}
                                  alt={t.teacher.name}
                                />
                                <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <span className="truncate text-sm font-medium text-foreground">
                                {t.teacher.name}
                              </span>
                            </div>
                            <Badge
                              variant={
                                t.status === "OVERDUE"
                                  ? "destructive-light"
                                  : "warning-light"
                              }
                              className="font-mono tabular-nums"
                            >
                              {t.encodedCount}/{t.targetCount}
                            </Badge>
                          </div>
                        </FramePanel>
                      );
                    })}
                  </Frame>
                )}
              </div>

              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor={messageId}>
                    Notification Message
                  </FieldLabel>
                  <Textarea
                    id={messageId}
                    rows={5}
                    value={customMessage}
                    onChange={(e) =>
                      setDraft({ key: targetKey, value: e.target.value })
                    }
                    placeholder="Write a reminder message for subject handlers..."
                    className="min-h-28 resize-none"
                    required
                  />
                  <FieldDescription className="text-xs">
                    Dispatches an immediate priority in-app notification to all
                    incomplete teacher handlers for this subject.
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </div>
          </ScrollArea>

          <SheetFooter className="border-t border-border sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClose}
              disabled={bulkNudgeMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              size="sm"
              disabled={
                bulkNudgeMutation.isPending ||
                targetCountToNudge === 0 ||
                !trimmedMessage
              }
            >
              {bulkNudgeMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send aria-hidden="true" />
                  <span className="tabular-nums">
                    Nudge {targetCountToNudge}{" "}
                    {targetCountToNudge === 1 ? "Handler" : "Handlers"}
                  </span>
                </>
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export { NudgeSubjectModal as NudgeSubjectSheet };
export default NudgeSubjectModal;
