import React from "react";
import { CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface OnboardingSuccessViewProps {
  onEnterPortal: () => void;
}

export const OnboardingSuccessView: React.FC<OnboardingSuccessViewProps> = ({
  onEnterPortal,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-5 py-12 animate-in fade-in zoom-in-95 duration-200">
      <div className="size-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
        <CheckCircle2 className="size-9 stroke-[2.5]" />
      </div>
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl sm:text-[26px] font-semibold text-foreground tracking-tight leading-tight">
          You&apos;re all set!
        </h2>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-normal">
          Your permanent password and academic profile details have been
          secured. Welcome to BoardQuest!
        </p>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium pt-2">
        <Loader2 className="size-4 animate-spin text-primary" />
        <span>Redirecting to your faculty portal...</span>
      </div>
      <Button
        type="button"
        size="lg"
        onClick={onEnterPortal}
        className="mt-2 font-medium shadow-xs cursor-pointer gap-2 transition-colors inline-flex items-center"
      >
        <span>Enter Faculty Portal Now</span>
        <ArrowRight className="size-4" />
      </Button>
    </div>
  );
};

export default OnboardingSuccessView;
