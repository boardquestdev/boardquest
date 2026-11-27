import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "@/hooks/useAxiosPrivate";
import useRoleFlags from "@/hooks/useRoleFlags";
import { getStudentInitials } from "@/utils/studentUtils";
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
import { Badge } from "@/components/reui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Mail,
  Send,
  ExternalLink,
  Video,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Calendar,
} from "lucide-react";
import { showFeedback } from "@/components/modal";

export interface EmailStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student?: {
    id: string;
    name: string;
    email: string;
    level?: number;
    xp?: number;
    academicStanding?: string;
    isFailing?: boolean;
    failingSubjects?: string[];
    avgAccuracy?: number;
  } | null;
  guidanceId?: string;
  defaultSubjectCategory?: string;
  onSuccess?: () => void;
}

type TemplateType =
  | "CHECKIN"
  | "REMEDIAL"
  | "CONSULTATION"
  | "COMMENDATION"
  | "CUSTOM";

export function EmailStudentModal({
  isOpen,
  onClose,
  student,
  guidanceId,
  defaultSubjectCategory,
  onSuccess,
}: EmailStudentModalProps) {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();
  const { currentUser } = useRoleFlags();

  const [template, setTemplate] = useState<TemplateType>("CHECKIN");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [drillCategory, setDrillCategory] = useState(
    defaultSubjectCategory || ""
  );

  const firstName = student?.name ? student.name.split(" ")[0] : "Student";
  const advisorName = currentUser?.name || "Your Academic Advisor";
  const weakList =
    student?.failingSubjects && student.failingSubjects.length > 0
      ? student.failingSubjects.join(", ")
      : defaultSubjectCategory || "core exam subjects";

  // Pre-generate template contents when student or template changes
  const applyTemplate = (t: TemplateType) => {
    setTemplate(t);
    if (t === "CHECKIN") {
      setSubject(`Academic Progress Check-In: BoardQuest Study Plan Review`);
      setMessage(
        `Dear ${firstName},\n\nI hope your board exam preparations are going well. I have been monitoring your recent study activity on BoardQuest and wanted to check in regarding your daily drill pace and study plan objectives.\n\nPlease take a look at your active objectives in your dashboard and reach out if you have questions or require targeted study resources.\n\nBest regards,\n${advisorName}`
      );
    } else if (t === "REMEDIAL") {
      setSubject(
        `Academic Remediation Notice: Recommended Focus for ${weakList}`
      );
      setMessage(
        `Dear ${firstName},\n\nI reviewed your recent accuracy and discipline performance on BoardQuest. Your overall standing is currently in the remediation zone, particularly in ${weakList}.\n\nTo raise your readiness before the licensure exam, please allocate focused time to complete recommended daily drills and review rationale explanations for incorrect items.\n\nPlease let me know once you have finished your next set of practice drills so we can review your updated trajectory.\n\nBest regards,\n${advisorName}`
      );
    } else if (t === "CONSULTATION") {
      setSubject(`Invitation: 1-on-1 Academic Advising Consultation`);
      setMessage(
        `Dear ${firstName},\n\nI would like to schedule a 1-on-1 academic advising session with you to review your test-taking strategies and address questions in your lagging disciplines.\n\nPlease use the consultation link below to join our scheduled session, or reply to this email with times that suit your schedule.\n\nLooking forward to speaking with you.\n\nBest regards,\n${advisorName}`
      );
    } else if (t === "COMMENDATION") {
      setSubject(`Commendation: Outstanding Effort on BoardQuest Milestones`);
      setMessage(
        `Dear ${firstName},\n\nCongratulations on your recent consistency and effort on BoardQuest! Your progress across your study milestones is commendable. Keep maintaining your steady daily drill pace as we move closer to the licensure exam.\n\nBest regards,\n${advisorName}`
      );
    }
  };

  useEffect(() => {
    if (isOpen && student) {
      setDrillCategory(
        defaultSubjectCategory || (student.failingSubjects?.[0] ?? "")
      );
      // Default to REMEDIAL if student is failing, otherwise CHECKIN
      if (student.isFailing || student.academicStanding === "FAILING") {
        applyTemplate("REMEDIAL");
      } else {
        applyTemplate("CHECKIN");
      }
    }
  }, [isOpen, student, defaultSubjectCategory]);

  const sendMutation = useMutation({
    mutationFn: async () => {
      if (!student?.id) throw new Error("Student is required");
      const res = await axiosPrivate.post("/guidance/reachout", {
        studentId: student.id,
        guidanceId,
        subject: subject.trim(),
        message: message.trim(),
        meetingLink: meetingLink.trim() || undefined,
        drillCategory: drillCategory.trim() || undefined,
        templateType: template,
      });
      return res.data;
    },
    onSuccess: () => {
      showFeedback.success(
        `Outreach email successfully sent to ${student?.name || "student"}!`
      );
      queryClient.invalidateQueries({ queryKey: ["guidanceAssignments"] });
      queryClient.invalidateQueries({ queryKey: ["student", student?.id] });
      queryClient.invalidateQueries({ queryKey: ["students"] });
      onSuccess?.();
      onClose();
    },
    onError: (err: any) => {
      showFeedback.error(
        err?.response?.data?.message || "Failed to dispatch email."
      );
    },
  });

  const handleSend = () => {
    if (!subject.trim()) {
      showFeedback.error("Please enter an email subject line.");
      return;
    }
    if (!message.trim()) {
      showFeedback.error("Please compose a message for the student.");
      return;
    }
    sendMutation.mutate();
  };

  const getMailtoHref = () => {
    if (!student?.email) return "#";
    const encSubject = encodeURIComponent(subject.trim());
    const encBody = encodeURIComponent(
      meetingLink ? `${message}\n\nMeeting Link: ${meetingLink}` : message
    );
    return `mailto:${student.email}?subject=${encSubject}&body=${encBody}`;
  };

  if (!isOpen || !student) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl sm:w-[640px] p-0 flex flex-col gap-0 border-l border-border bg-background"
      >
        {/* Sheet Header */}
        <SheetHeader className="p-5 border-b border-border/80 bg-muted/20 flex flex-col gap-1 shrink-0">
          <div className="flex items-center gap-3 pr-6">
            <div className="size-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <Mail className="size-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <SheetTitle className="text-sm font-semibold text-foreground truncate">
                  Reach Out via Email
                </SheetTitle>
                <Badge variant="outline" className="text-[10px] font-medium">
                  Faculty Outreach
                </Badge>
              </div>
              <SheetDescription className="text-xs text-muted-foreground">
                Send an official guidance and advising email to your assigned student.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs font-sans">
          {/* Student Profile Strip (Unboxed, No Card at Top of Sheet Content) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-border/60">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar className="size-9 border border-border shrink-0">
                <AvatarFallback className="font-semibold text-xs uppercase bg-muted text-muted-foreground">
                  {getStudentInitials(student)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-xs text-foreground truncate">
                    {student.name}
                  </span>
                  <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0">
                    Lvl {student.level || 1}
                  </Badge>
                </div>
                <span className="text-xs text-muted-foreground truncate">
                  {student.email}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {student.isFailing || student.academicStanding === "FAILING" ? (
                <Badge
                  variant="destructive-light"
                  className="text-xs font-semibold inline-flex items-center gap-1"
                >
                  <AlertTriangle className="size-3 text-destructive" aria-hidden="true" />
                  <span>Failing · {student.avgAccuracy ?? 0}%</span>
                </Badge>
              ) : student.academicStanding === "PASSING" ? (
                <Badge
                  variant="success-light"
                  className="text-xs font-semibold inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="size-3 text-success" aria-hidden="true" />
                  <span>Passing · {student.avgAccuracy ?? 0}%</span>
                </Badge>
              ) : null}
            </div>
          </div>
          {/* Quick Template Picker */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>Select Communication Template</span>
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => applyTemplate("CHECKIN")}
                className={`p-2.5 rounded-md text-left border text-xs transition-colors cursor-pointer flex flex-col items-start gap-1 min-w-0 ${
                  template === "CHECKIN"
                    ? "border-primary bg-primary/10 text-primary font-semibold shadow-2xs"
                    : "border-border/80 bg-card hover:bg-muted/50 text-muted-foreground"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 font-semibold">
                  <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Check-In</span>
                </div>
                <span className="text-[11px] opacity-80 truncate">
                  Study plan review
                </span>
              </button>

              <button
                type="button"
                onClick={() => applyTemplate("REMEDIAL")}
                className={`p-2.5 rounded-md text-left border text-xs transition-colors cursor-pointer flex flex-col items-start gap-1 min-w-0 ${
                  template === "REMEDIAL"
                    ? "border-destructive bg-destructive/10 text-destructive font-semibold shadow-2xs"
                    : "border-border/80 bg-card hover:bg-muted/50 text-muted-foreground"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 font-semibold">
                  <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Remediation</span>
                </div>
                <span className="text-[11px] opacity-80 truncate">
                  Weak subjects
                </span>
              </button>

              <button
                type="button"
                onClick={() => applyTemplate("CONSULTATION")}
                className={`p-2.5 rounded-md text-left border text-xs transition-colors cursor-pointer flex flex-col items-start gap-1 min-w-0 ${
                  template === "CONSULTATION"
                    ? "border-primary/80 bg-primary/10 text-primary font-semibold shadow-2xs"
                    : "border-border/80 bg-card hover:bg-muted/50 text-muted-foreground"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 font-semibold">
                  <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Consultation</span>
                </div>
                <span className="text-[11px] opacity-80 truncate">
                  1-on-1 meeting
                </span>
              </button>

              <button
                type="button"
                onClick={() => applyTemplate("COMMENDATION")}
                className={`p-2.5 rounded-md text-left border text-xs transition-colors cursor-pointer flex flex-col items-start gap-1 min-w-0 ${
                  template === "COMMENDATION"
                    ? "border-success bg-success/10 text-success font-semibold shadow-2xs"
                    : "border-border/80 bg-card hover:bg-muted/50 text-muted-foreground"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 font-semibold">
                  <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Commendation</span>
                </div>
                <span className="text-[11px] opacity-80 truncate">
                  Praise milestones
                </span>
              </button>
            </div>
          </div>

          {/* Email Subject */}
          <div className="space-y-1.5">
            <Label htmlFor="reachout-subject" className="text-xs font-semibold text-foreground">
              Email Subject Line <span className="text-destructive">*</span>
            </Label>
            <Input
              id="reachout-subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setTemplate("CUSTOM");
              }}
              placeholder="e.g. Academic Guidance Check-In: BoardQuest Study Plan Review"
              className="h-9 text-xs md:text-xs rounded-md bg-card border-border"
            />
          </div>

          {/* Email Message Textarea */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <Label htmlFor="reachout-message" className="text-xs font-semibold text-foreground">
                Message Body <span className="text-destructive">*</span>
              </Label>
              <span className="text-[11px] text-muted-foreground">
                Replies go to: {currentUser?.email || "advisor email"}
              </span>
            </div>
            <Textarea
              id="reachout-message"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setTemplate("CUSTOM");
              }}
              rows={6}
              placeholder="Write your guidance instructions, feedback, and encouragement..."
              className="text-xs md:text-xs rounded-md bg-card border-border font-sans resize-y leading-relaxed min-h-[140px]"
            />
          </div>

          {/* Optional Video / Consultation Link & Focus Subject */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <Label
                htmlFor="reachout-meeting"
                className="text-xs font-semibold text-foreground flex items-center gap-1.5"
              >
                <Video className="size-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>
                  Consultation Link{" "}
                  <span className="text-muted-foreground font-normal">(Optional)</span>
                </span>
              </Label>
              <Input
                id="reachout-meeting"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                className="h-9 text-xs md:text-xs rounded-md bg-card border-border"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="reachout-focus"
                className="text-xs font-semibold text-foreground flex items-center gap-1.5"
              >
                <BookOpen className="size-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>
                  Focus Subject{" "}
                  <span className="text-muted-foreground font-normal">(Optional)</span>
                </span>
              </Label>
              <Input
                id="reachout-focus"
                value={drillCategory}
                onChange={(e) => setDrillCategory(e.target.value)}
                placeholder="e.g. Clinical Chemistry"
                className="h-9 text-xs md:text-xs rounded-md bg-card border-border"
              />
            </div>
          </div>
        </div>

        {/* Sheet Footer */}
        <SheetFooter className="p-4 bg-muted/20 border-t border-border/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Secondary Action: Open in External Mail Client */}
          <a
            href={getMailtoHref()}
            className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 font-medium transition-colors order-2 sm:order-1"
            title="Open pre-filled draft in your default desktop mail app"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            <span>Open in Desktop Mail Client</span>
          </a>

          {/* Primary Action Buttons */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end order-1 sm:order-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={sendMutation.isPending}
              className="h-8 px-3 text-xs cursor-pointer"
            >
              Cancel
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={handleSend}
              disabled={sendMutation.isPending}
              className="h-8 px-3 text-xs font-semibold cursor-pointer gap-1.5"
            >
              {sendMutation.isPending ? (
                <>
                  <span className="size-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  <span>Dispatching...</span>
                </>
              ) : (
                <>
                  <Send className="size-3.5" aria-hidden="true" />
                  <span>Send Official Email</span>
                </>
              )}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default EmailStudentModal;
