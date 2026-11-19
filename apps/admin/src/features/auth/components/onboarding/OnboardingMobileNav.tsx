import React from "react";
import { GraduationCap, LogOut } from "lucide-react";
import {
  Stepper,
  StepperNav,
  StepperItem,
  StepperIndicator,
  StepperSeparator,
} from "@/components/reui/stepper";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import type { OnboardingStep } from "./OnboardingSidebar";

export interface OnboardingMobileNavProps {
  currentStep: OnboardingStep;
  isSuccess: boolean;
  userRole: string;
  onLogout: () => void;
}

export const OnboardingMobileNav: React.FC<OnboardingMobileNavProps> = ({
  currentStep,
  isSuccess,
  userRole,
  onLogout,
}) => {
  const isStep1Completed =
    currentStep === "terms" || currentStep === "password" || isSuccess;
  const isStep2Completed = currentStep === "password" || isSuccess;

  const activeStepValue = isSuccess
    ? 4
    : currentStep === "password"
      ? 3
      : currentStep === "terms"
        ? 2
        : 1;

  const getStepMeta = (step: OnboardingStep, success: boolean) => {
    if (success) {
      return { title: "Complete", counter: "Step 3 of 3" };
    }
    switch (step) {
      case "welcome":
        return { title: "Welcome", counter: "Step 1 of 3" };
      case "terms":
        return { title: "Terms & Privacy", counter: "Step 2 of 3" };
      case "password":
        return { title: "Profile & Security", counter: "Step 3 of 3" };
      default:
        return { title: "Profile", counter: "Step 1 of 3" };
    }
  };

  const stepMeta = getStepMeta(currentStep, isSuccess);

  return (
    <header className="md:hidden w-full  border-border bg-background/90 backdrop-blur-md px-4 py-3 sm:px-6 flex flex-col gap-3 sticky top-0 z-20">
      {/* Mobile Top Row: Brand & Sign Out Action */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
            <GraduationCap className="size-3.5 stroke-[2.2]" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            BoardQuest
          </span>
          <Badge variant="primary-light">
            {userRole}
          </Badge>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onLogout}
          className="text-xs text-muted-foreground hover:text-foreground cursor-pointer gap-1 transition-colors"
        >
          <LogOut className="size-3.5" />
          <span className="text-xs">Sign Out</span>
        </Button>
      </div>

      {/* Mobile Stepper Section matching reference design */}
      <div className="flex flex-col gap-2 pt-1 border-t border-border/50">
        {/* Step Title on Left, Counter on Right */}
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-foreground tracking-tight">
            {stepMeta.title}
          </span>
          <span className="text-muted-foreground font-medium tabular-nums text-xs">
            {stepMeta.counter}
          </span>
        </div>

        {/* Horizontal Stepper Row */}
        <Stepper value={activeStepValue} orientation="horizontal" className="w-full">
          <StepperNav className="w-full flex items-center">
            <StepperItem step={1} completed={isStep1Completed}>
              <StepperIndicator />
              <StepperSeparator />
            </StepperItem>

            <StepperItem step={2} completed={isStep2Completed}>
              <StepperIndicator />
              <StepperSeparator />
            </StepperItem>

            <StepperItem step={3} completed={isSuccess}>
              <StepperIndicator />
            </StepperItem>
          </StepperNav>
        </Stepper>
      </div>
    </header>
  );
};

export default OnboardingMobileNav;
