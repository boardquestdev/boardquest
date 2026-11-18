import { CheckCircle2, Clock, FileText, AlertCircle } from "lucide-react";
import { QuestionStatus } from "@/types/question";

interface QuestionLifecycleStepperProps {
  status: QuestionStatus | string;
  className?: string;
}

export default function QuestionLifecycleStepper({
  status,
  className = "",
}: QuestionLifecycleStepperProps) {
  const steps = [
    {
      id: "DRAFT",
      label: "Draft",
      description: "Author drafting workspace",
      icon: FileText,
    },
    {
      id: "PENDING_REVIEW",
      label: "Pending Review",
      description: "Submitted for verification",
      icon: Clock,
    },
    {
      id: "PENDING_REVISION",
      label: "Pending Revision",
      description: "Comments provided by reviewer",
      icon: AlertCircle,
    },
    {
      id: "APPROVED",
      label: "Approved & Live",
      description: "Available in evaluation pool",
      icon: CheckCircle2,
    },
  ];

  const getStepState = (stepId: string) => {
    if (status === "APPROVED") {
      return stepId === "PENDING_REVISION" ? "skipped" : "completed";
    }
    if (status === "PENDING_REVISION" || status === "NEEDS_REVISION") {
      if (stepId === "DRAFT" || stepId === "PENDING_REVIEW") return "completed";
      if (stepId === "PENDING_REVISION" || stepId === "NEEDS_REVISION") return "active_warning";
      return "upcoming";
    }
    if (status === "PENDING_REVIEW") {
      if (stepId === "DRAFT") return "completed";
      if (stepId === "PENDING_REVIEW") return "active";
      if (stepId === "PENDING_REVISION") return "skipped";
      return "upcoming";
    }
    // DRAFT
    if (stepId === "DRAFT") return "active";
    if (stepId === "PENDING_REVISION") return "skipped";
    return "upcoming";
  };

  return (
    <div className={`w-full font-sans ${className}`}>
      <div className="flex items-center justify-between gap-1 w-full min-w-0">
        {steps.map((step, idx) => {
          const stepState = getStepState(step.id);
          const Icon = step.icon;

          let badgeStyles = "bg-muted text-muted-foreground border-border/70";
          let textStyles = "text-muted-foreground";
          let lineStyles = "bg-border/60";

          if (stepState === "completed") {
            badgeStyles = "bg-success/15 text-success border-success/30";
            textStyles = "text-foreground font-semibold";
            lineStyles = "bg-success/50";
          } else if (stepState === "active") {
            badgeStyles = "bg-primary text-primary-foreground border-primary shadow-xs ring-2 ring-primary/20";
            textStyles = "text-foreground font-bold";
          } else if (stepState === "active_warning") {
            badgeStyles = "bg-warning/20 text-warning border-warning/40 shadow-xs ring-2 ring-warning/20";
            textStyles = "text-warning-foreground dark:text-warning font-bold";
          }

          return (
            <div key={step.id} className="flex items-center flex-1 min-w-0 last:flex-initial">
              <div className="flex items-center gap-1.5 min-w-0" title={step.description}>
                <div
                  className={`size-6 rounded-full border flex items-center justify-center shrink-0 transition-colors ${badgeStyles}`}
                >
                  <Icon size={12} className="stroke-[2.5]" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className={`text-[10px] sm:text-[11px] leading-tight truncate ${textStyles}`}>
                    {step.label}
                  </span>
                </div>
              </div>

              {idx < steps.length - 1 && (
                <div className={`h-[2px] flex-1 min-w-1.5 mx-1.5 sm:mx-2 rounded-full shrink ${lineStyles}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
