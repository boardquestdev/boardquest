import React from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Frame, FramePanel } from "@/components/reui/frame";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { TermsAndPrivacyContent } from "../first-login/TermsAndPrivacyContent";

export interface OnboardingTermsStepProps {
  acceptedTerms: boolean;
  onAcceptedTermsChange: (checked: boolean) => void;
  acceptedPrivacy: boolean;
  onAcceptedPrivacyChange: (checked: boolean) => void;
  isSavingTerms: boolean;
  onBack: () => void;
  onProceed: () => void;
}

export const OnboardingTermsStep: React.FC<OnboardingTermsStepProps> = ({
  acceptedTerms,
  onAcceptedTermsChange,
  acceptedPrivacy,
  onAcceptedPrivacyChange,
  isSavingTerms,
  onBack,
  onProceed,
}) => {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col gap-1.5 text-left">
        <h2 className="text-2xl sm:text-[26px] font-semibold text-foreground tracking-tight leading-tight">
          Terms & compliance
        </h2>
        <p className="text-sm text-muted-foreground leading-normal">
          Review the institutional Terms of Service and Data Privacy Act of 2012.
        </p>
      </div>

      {/* ReUI Frame: Scrollable Document Container */}
      <Frame variant="default" spacing="sm" className="p-0">
        <FramePanel
          tabIndex={0}
          className="h-[500px] overflow-y-auto p-4 p-e text-xs text-foreground/90 leading-relaxed [scrollbar-width:thin] focus:outline-none focus-visible:ring-1 focus-visible:ring-ring bg-muted/20"
        >
          <TermsAndPrivacyContent />
        </FramePanel>
      </Frame>

      {/* Compliance Checkboxes */}
      <div className="flex flex-col gap-2 pt-1">
        <Label className="flex items-start gap-3 p-3 cursor-pointer transition-colors ">
          <Checkbox
            id="accept-terms-check"
            checked={acceptedTerms}
            onCheckedChange={(checked) => onAcceptedTermsChange(Boolean(checked))}
            className="mt-0.5"
          />
          <div className="text-xs space-y-0.5 leading-normal">
            <span className="font-medium text-foreground block">
              I accept the Faculty Terms and Conditions of System Use.
            </span>
            <span className="text-[11px] text-muted-foreground block">
              Agrees to intellectual property ownership and credential confidentiality.
            </span>
          </div>
        </Label>

        <Label className="flex items-start gap-3 p-3 cursor-pointer transition-colors">
          <Checkbox
            id="accept-privacy-check"
            checked={acceptedPrivacy}
            onCheckedChange={(checked) => onAcceptedPrivacyChange(Boolean(checked))}
            className="mt-0.5"
          />
          <div className="text-xs space-y-0.5 leading-normal">
            <span className="font-medium text-foreground block">
              I acknowledge and consent to the Data Privacy Act of 2012 (RA 10173).
            </span>
            <span className="text-[11px] text-muted-foreground block">
              Consents to official institutional processing for academic evaluation.
            </span>
          </div>
        </Label>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onBack}
          className="cursor-pointer transition-colors"
        >
          <ArrowLeft className="size-3.5 mr-1.5" />
          <span>Back</span>
        </Button>

        <Button
          type="button"
          size="lg"
          disabled={!acceptedTerms || !acceptedPrivacy || isSavingTerms}
          onClick={onProceed}
          className="flex-1 font-medium shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
        >
          {isSavingTerms && <Loader2 className="size-4 animate-spin" />}
          <span>Continue</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
};

export default OnboardingTermsStep;
