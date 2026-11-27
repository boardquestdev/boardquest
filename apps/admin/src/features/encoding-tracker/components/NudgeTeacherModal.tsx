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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Bell, Loader2, Send, Users } from "lucide-react";
import type { FacultyTrackItem } from "../types/encodingTracker.types";
import {
  useSendTeacherNudgeMutation,
  useSendBulkTeacherNudgesMutation,
} from "../api/useEncodingTracker";
import { showFeedback } from "@/components/modal";

export interface NudgeTeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: FacultyTrackItem | null;
  isBulk?: boolean;
  incompleteCount?: number;
  selectedSubject?: string;
  schoolYear?: string;
}

const DEFAULT_BULK_MESSAGE =
  "Hi, this is a reminder from the Academic Team to complete your assigned question encoding quota. Please log in to your question bank to continue encoding your remaining items.";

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

export function NudgeTeacherModal({
  isOpen,
  onClose,
  item,
  isBulk = false,
  incompleteCount = 0,
  selectedSubject,
  schoolYear,
}: NudgeTeacherModalProps) {
  const messageId = useId();
  const [draft, setDraft] = useState<{ key: string; value: string } | null>(
    null,
  );

  const singleNudgeMutation = useSendTeacherNudgeMutation();
  const bulkNudgeMutation = useSendBulkTeacherNudgesMutation();

  const targetKey = isBulk ? "bulk" : (item?.id ?? "none");
  const defaultMessage = isBulk
    ? DEFAULT_BULK_MESSAGE
    : item
      ? `Hi ${item.teacher.name}, this is a reminder that you have ${item.remainingCount} questions remaining out of your target of ${item.targetCount} for ${item.subject.name}. Please take some time to continue authoring your questions.`
      : "";

  const customMessage =
    draft && draft.key === targetKey ? draft.value : defaultMessage;

  const isPending = singleNudgeMutation.isPending || bulkNudgeMutation.isPending;
  const trimmedMessage = customMessage.trim();

  const handleClose = () => {
    setDraft(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!trimmedMessage) {
      showFeedback.error("Please enter a notification message.");
      return;
    }

    if (isBulk) {
      if (incompleteCount === 0) {
        showFeedback.info("All faculty members have completed their quotas.");
        handleClose();
        return;
      }

      try {
        const res = await bulkNudgeMutation.mutateAsync({
          subjectId: selectedSubject === "ALL" ? undefined : selectedSubject,
          schoolYear,
          customMessage: trimmedMessage,
        });
        showFeedback.success(
          `Reminders dispatched to ${res.data?.totalNudged || incompleteCount} faculty members!`,
        );
        handleClose();
      } catch (err: unknown) {
        showFeedback.error(
          getErrorMessage(err, "Failed to dispatch bulk reminders"),
        );
      }
    } else if (item) {
      try {
        await singleNudgeMutation.mutateAsync({
          teacherId: item.teacher.id,
          subjectId: item.subject.id,
          customMessage: trimmedMessage,
        });
        showFeedback.success(`Reminder sent to ${item.teacher.name}!`);
        handleClose();
      } catch (err: unknown) {
        showFeedback.error(
          getErrorMessage(err, "Failed to send reminder to teacher"),
        );
      }
    }
  };

  if (!isBulk && !item) return null;

  const isOverdue = !isBulk && item?.status === "OVERDUE";

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isPending) handleClose();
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
                  {isBulk
                    ? "Nudge Incomplete Faculty"
                    : `Nudge ${item?.teacher.name ?? "Faculty"}`}
                </SheetTitle>
                {isBulk && (
                  <Badge variant="outline" className="tabular-nums">
                    {incompleteCount}
                  </Badge>
                )}
              </div>
              <SheetDescription className="flex flex-wrap items-center gap-1.5 text-xs">
                {isBulk ? (
                  <span>
                    Sends in-app notifications to all faculty with incomplete quotas.
                  </span>
                ) : (
                  <>
                    <span>{item?.subject.name}</span>
                    <span
                      aria-hidden="true"
                      className="size-1 shrink-0 rounded-full bg-muted-foreground/40"
                    />
                    <span className="tabular-nums">
                      {item?.remainingCount ?? 0} items remaining
                    </span>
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
              <Frame spacing="sm">
                <FramePanel>
                  <div className="flex items-center justify-between gap-3 p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <Users
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-sm font-medium text-foreground">
                          {isBulk
                            ? `${incompleteCount} incomplete ${
                                incompleteCount === 1 ? "faculty member" : "faculty members"
                              }`
                            : item?.teacher.email || item?.teacher.name}
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {isBulk
                            ? schoolYear
                              ? `${schoolYear} encoding cycle`
                              : "Active encoding cycle"
                            : `${item?.encodedCount ?? 0} of ${
                                item?.targetCount ?? 0
                              } questions encoded`}
                        </span>
                      </div>
                    </div>
                    <Badge variant={isOverdue ? "destructive-light" : "warning-light"}>
                      {isOverdue ? "Overdue" : "Incomplete"}
                    </Badge>
                  </div>
                </FramePanel>
              </Frame>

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
                    placeholder="Write a reminder message for faculty..."
                    className="min-h-28 resize-none"
                    required
                  />
                  <FieldDescription className="text-xs">
                    This message will appear in the teacher&apos;s notification
                    center with a direct shortcut to author questions.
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
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              size="sm"
              disabled={
                isPending ||
                !trimmedMessage ||
                (isBulk && incompleteCount === 0)
              }
            >
              {isPending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send aria-hidden="true" />
                  <span>
                    {isBulk ? "Send Bulk Reminders" : "Send Reminder"}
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

export { NudgeTeacherModal as NudgeTeacherSheet };

