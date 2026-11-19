import React from "react";
import {
  Sparkles,
  BookOpenCheck,
  FileText,
  UserCheck,
  ArrowRight,
} from "lucide-react";
import { Frame, FramePanel } from "@/components/reui/frame";
import { Button } from "@/components/ui/button";

export interface OnboardingWelcomeStepProps {
  displayName: string;
  userRole: string;
  onProceed: () => void;
}

export const OnboardingWelcomeStep: React.FC<OnboardingWelcomeStepProps> = ({
  displayName,
  userRole,
  onProceed,
}) => {
  return (
    <div className="flex flex-col gap-6  animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col gap-1.5 text-left">
        <h2 className="text-2xl sm:text-[26px] font-semibold text-foreground tracking-tight leading-tight">
          Welcome to BoardQuest
        </h2>
        <p className="text-sm text-muted-foreground leading-normal">
          Add the details teammates will see across the workspace and activate
          your institutional access.
        </p>
      </div>

      {/* Welcome Frame Banner */}
      <Frame variant="default" spacing="sm">
        <FramePanel className="flex items-center gap-3.5 p-4 bg-muted/20">
          <div className="size-10 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
            <Sparkles className="size-5 stroke-[2.2]" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-foreground">
              Hello, {displayName}!
            </span>
            <span className="text-xs text-muted-foreground">
              Appointed as {userRole} • BoardQuest Academic Faculty
            </span>
          </div>
        </FramePanel>
      </Frame>

      {/* Academic Capabilities Overview */}
      <div className="flex flex-col gap-2.5">
        <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
          Your Academic Capabilities
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Frame variant="default" spacing="sm">
            <FramePanel className="p-3.5 bg-muted/20 flex flex-col gap-1.5 h-full">
              <BookOpenCheck className="size-4 text-primary" />
              <span className="text-xs font-semibold text-foreground">
                Question Bank
              </span>
              <span className="text-[11px] text-muted-foreground leading-normal">
                Author and peer-review board-style examination questions.
              </span>
            </FramePanel>
          </Frame>

          <Frame variant="default" spacing="sm">
            <FramePanel className="p-3.5 bg-muted/20 flex flex-col gap-1.5 h-full">
              <FileText className="size-4 text-primary" />
              <span className="text-xs font-semibold text-foreground">
                Syllabus Pacing
              </span>
              <span className="text-[11px] text-muted-foreground leading-normal">
                Align items to Table of Specifications and cognitive domains.
              </span>
            </FramePanel>
          </Frame>

          <Frame variant="default" spacing="sm">
            <FramePanel className="p-3.5 bg-muted/20 flex flex-col gap-1.5 h-full">
              <UserCheck className="size-4 text-primary" />
              <span className="text-xs font-semibold text-foreground">
                Data Integrity
              </span>
              <span className="text-[11px] text-muted-foreground leading-normal">
                Safeguard academic assessment confidentiality and student metrics.
              </span>
            </FramePanel>
          </Frame>
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-2">
        <Button
          type="button"
          size="lg"
          onClick={onProceed}
          className="w-full font-medium shadow-xs cursor-pointer gap-2 transition-colors inline-flex items-center justify-center"
        >
          <span>Continue Setup</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
};

export default OnboardingWelcomeStep;
