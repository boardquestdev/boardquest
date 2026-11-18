import React from "react";
import { GraduationCap, LogOut } from "lucide-react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import {
  Stepper,
  StepperNav,
  StepperItem,
  StepperIndicator,
  StepperSeparator,
  StepperTitle,
  StepperDescription,
} from "@/components/reui/stepper";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export type OnboardingStep = "welcome" | "terms" | "password";

export interface OnboardingSidebarProps {
  currentStep: OnboardingStep;
  isSuccess: boolean;
  userRole: string;
  userEmail?: string;
  onLogout: () => void;
}

export const OnboardingSidebar: React.FC<OnboardingSidebarProps> = ({
  currentStep,
  isSuccess,
  userRole,
  userEmail,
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

  return (
    <SidebarProvider
      defaultOpen
      className="hidden md:flex min-h-screen w-auto shrink-0 z-10"
    >
      <Sidebar
        collapsible="none"
        className="w-[300px] bg-background/60 backdrop-blur-md text-foreground p-5 flex flex-col justify-between"
      >
        {/* ReUI Sidebar Header: Brand Emblem */}
        <SidebarHeader className="p-0">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
              <GraduationCap className="size-4 stroke-[2.2]" />
            </div>
            <span className="text-base font-semibold tracking-tight text-foreground">
              BoardQuest
            </span>
          </div>
        </SidebarHeader>

        {/* ReUI Sidebar Content: Stepper Navigation */}
        <SidebarContent className="p-0 py-8 overflow-visible">
          <SidebarGroup className="p-0">
            <SidebarGroupContent>
              <Stepper value={activeStepValue} orientation="vertical">
                <StepperNav>
                  {/* Step 1: Welcome */}
                  <StepperItem step={1} completed={isStep1Completed}>
                    <div className="flex flex-col items-center">
                      <StepperIndicator />
                      <StepperSeparator />
                    </div>
                    <div className="flex flex-col pt-0.5">
                      <StepperTitle>Welcome</StepperTitle>
                      <StepperDescription>
                        Portal overview & access.
                      </StepperDescription>
                    </div>
                  </StepperItem>

                  {/* Step 2: Terms & Privacy */}
                  <StepperItem step={2} completed={isStep2Completed}>
                    <div className="flex flex-col items-center">
                      <StepperIndicator />
                      <StepperSeparator />
                    </div>
                    <div className="flex flex-col pt-0.5">
                      <StepperTitle>Terms & Privacy</StepperTitle>
                      <StepperDescription>
                        Policies & RA 10173.
                      </StepperDescription>
                    </div>
                  </StepperItem>

                  {/* Step 3: Profile & Security */}
                  <StepperItem step={3} completed={isSuccess}>
                    <div className="flex flex-col items-center">
                      <StepperIndicator />
                    </div>
                    <div className="flex flex-col pt-0.5">
                      <StepperTitle>Profile & Security</StepperTitle>
                      <StepperDescription>
                        Personal details & password.
                      </StepperDescription>
                    </div>
                  </StepperItem>
                </StepperNav>
              </Stepper>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* ReUI Sidebar Footer: User Session Pill & Sign Out Action */}
        <SidebarFooter className="p-0 pt-6">
          <div className="flex flex-col gap-4">
            <Separator />
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col min-w-0">
                <Badge variant="primary-light">
                  {userRole}
                </Badge>
                <span className="text-xs text-muted-foreground truncate mt-1 max-w-[160px]">
                  {userEmail}
                </span>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onLogout}
                className="text-xs text-muted-foreground hover:text-foreground cursor-pointer gap-1.5 transition-colors"
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </Button>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  );
};

export default OnboardingSidebar;
