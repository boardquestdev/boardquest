import React, { useState, useId } from "react";
import {
  Eye,
  EyeOff,
  AlertCircle,
  Check,
  ShieldCheck,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/reui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/reui/alert";
import { Frame, FramePanel } from "@/components/reui/frame";

export interface OnboardingProfileFormData {
  firstName: string;
  middleName: string;
  lastName: string;
  phoneNumber: string;
  employeeId: string;
  password: string;
  confirmPassword: string;
}

export interface OnboardingProfileStepProps {
  displayName: string;
  userEmail?: string;
  userRole: string;
  formData: OnboardingProfileFormData;
  onChangeField: (
    field: keyof OnboardingProfileFormData,
    value: string,
  ) => void;
  errorMessage: string | null;
  isSubmitting: boolean;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const OnboardingProfileStep: React.FC<OnboardingProfileStepProps> = ({
  displayName,
  userEmail,
  userRole,
  formData,
  onChangeField,
  errorMessage,
  isSubmitting,
  onBack,
  onSubmit,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const firstNameId = useId();
  const middleNameId = useId();
  const lastNameId = useId();
  const phoneId = useId();
  const employeeIdFieldId = useId();
  const newPasswordId = useId();
  const confirmPasswordId = useId();

  // Password criteria verification
  const hasMinLength = formData.password.length >= 8;
  const hasUppercase = /[A-Z]/.test(formData.password);
  const hasLowercase = /[a-z]/.test(formData.password);
  const hasNumber = /[0-9]/.test(formData.password);
  const hasSpecial = /[^A-Za-z0-9]/.test(formData.password);
  const passwordsMatch =
    formData.password.length > 0 &&
    formData.password === formData.confirmPassword;

  const validCount = [
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecial,
  ].filter(Boolean).length;

  const isPasswordValid = validCount === 5 && passwordsMatch;
  const isProfileValid =
    formData.firstName.trim().length > 0 && formData.lastName.trim().length > 0;
  const canSubmit = isPasswordValid && isProfileValid && !isSubmitting;

  const getStrengthInfo = () => {
    if (formData.password.length === 0) {
      return {
        label: "Not entered",
        textColor: "text-muted-foreground",
        indicatorColor: "bg-muted",
        percentage: 0,
      };
    }
    if (validCount <= 2) {
      return {
        label: "Weak",
        textColor: "text-destructive",
        indicatorColor: "bg-destructive",
        percentage: 25,
      };
    }
    if (validCount <= 4) {
      return {
        label: "Moderate",
        textColor: "text-primary",
        indicatorColor: "bg-primary/80",
        percentage: 65,
      };
    }
    return {
      label: "Strong",
      textColor: "text-primary",
      indicatorColor: "bg-primary",
      percentage: 100,
    };
  };

  const strength = getStrengthInfo();

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase() || "BQ";
  };

  const CRITERIA = [
    { id: "min-length", label: "At least 8 characters", valid: hasMinLength },
    { id: "uppercase", label: "At least 1 uppercase letter", valid: hasUppercase },
    { id: "lowercase", label: "At least 1 lowercase letter", valid: hasLowercase },
    { id: "number", label: "At least 1 number", valid: hasNumber },
    {
      id: "special",
      label: "At least 1 special character (!@#$%^&*)",
      valid: hasSpecial,
      fullWidth: true,
    },
  ];

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col gap-1.5 text-left">
        <h2 className="text-2xl sm:text-[26px] font-semibold text-foreground tracking-tight leading-tight">
          Set up your profile
        </h2>
        <p className="text-sm text-muted-foreground leading-normal">
          Add the details teammates will see across the workspace.
        </p>
      </div>

      {/* Profile Header using Avatar and ReUI Badge */}
      <div className="flex items-center gap-3.5 pt-1">
        <Avatar size="lg" className="border border-primary/20">
          <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
            {getInitials(displayName)}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-foreground">
              {displayName}
            </span>
            <Badge variant="primary-light">
              {userRole}
            </Badge>
          </div>
          <span className="text-xs text-muted-foreground mt-0.5">
            {userEmail || "Academic faculty account"}
          </span>
        </div>
      </div>

      {/* ReUI Alert: Error Notice */}
      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Unable to complete setup</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {/* Field: First Name & Last Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor={firstNameId}
            className="text-xs font-medium text-foreground"
          >
            First name <span className="text-destructive">*</span>
          </Label>
          <Input
            id={firstNameId}
            type="text"
            value={formData.firstName}
            onChange={(e) => onChangeField("firstName", e.target.value)}
            placeholder="Enter first name"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor={lastNameId}
            className="text-xs font-medium text-foreground"
          >
            Last name <span className="text-destructive">*</span>
          </Label>
          <Input
            id={lastNameId}
            type="text"
            value={formData.lastName}
            onChange={(e) => onChangeField("lastName", e.target.value)}
            placeholder="Enter last name"
            required
          />
        </div>
      </div>

      {/* Field: Middle Name & Phone Number */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor={middleNameId}
            className="text-xs font-medium text-foreground"
          >
            Middle name
          </Label>
          <Input
            id={middleNameId}
            type="text"
            value={formData.middleName}
            onChange={(e) => onChangeField("middleName", e.target.value)}
            placeholder="Optional"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor={phoneId}
            className="text-xs font-medium text-foreground"
          >
            Phone number
          </Label>
          <Input
            id={phoneId}
            type="tel"
            value={formData.phoneNumber}
            onChange={(e) => onChangeField("phoneNumber", e.target.value)}
            placeholder="e.g. 09171234567"
          />
        </div>
      </div>

      {/* Field: Faculty Employee ID */}
      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor={employeeIdFieldId}
          className="text-xs font-medium text-foreground"
        >
          Faculty employee ID
        </Label>
        <Input
          id={employeeIdFieldId}
          type="text"
          value={formData.employeeId}
          onChange={(e) => onChangeField("employeeId", e.target.value)}
          placeholder="e.g. EMP-1002"
        />
      </div>

      {/* Passwords Section */}
      <div className="pt-2 flex flex-col gap-3.5">
        <Separator />
        <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
          Permanent Security Password
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* New Password */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor={newPasswordId}
              className="text-xs font-medium text-foreground"
            >
              New password <span className="text-destructive">*</span>
            </Label>
            <InputGroup>
              <InputGroupInput
                id={newPasswordId}
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => onChangeField("password", e.target.value)}
                placeholder="Create password"
                required
              />
              <InputGroupAddon align="inline-end">
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-muted-foreground hover:text-foreground p-1 cursor-pointer transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                </button>
              </InputGroupAddon>
            </InputGroup>
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor={confirmPasswordId}
              className="text-xs font-medium text-foreground"
            >
              Confirm password <span className="text-destructive">*</span>
            </Label>
            <InputGroup>
              <InputGroupInput
                id={confirmPasswordId}
                type={showConfirmPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) =>
                  onChangeField("confirmPassword", e.target.value)
                }
                placeholder="Confirm password"
                required
              />
              <InputGroupAddon align="inline-end">
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="text-muted-foreground hover:text-foreground p-1 cursor-pointer transition-colors"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                </button>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>

        {/* ReUI Progress: Password Strength Meter */}
        <div className="flex flex-col gap-1.5 pt-0.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Password strength:</span>
            <span className={cn("font-semibold transition-colors", strength.textColor)}>
              {strength.label}
            </span>
          </div>
          <Progress
            value={strength.percentage}
            className="h-1.5"
            indicatorClassName={cn("transition-[transform,background-color] duration-300", strength.indicatorColor)}
          />
        </div>

        {/* ReUI Frame: Criteria Checklist */}
        <Frame variant="default" spacing="sm">
          <FramePanel className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 bg-muted/20 text-xs">
            {CRITERIA.map((criterion) => (
              <div
                key={criterion.id}
                className={cn(
                  "flex items-center gap-2",
                  criterion.fullWidth && "sm:col-span-2",
                )}
              >
                <div
                  className={cn(
                    "size-3.5 rounded-full flex items-center justify-center shrink-0 transition-colors",
                    criterion.valid
                      ? "bg-primary text-primary-foreground font-bold"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Check className="size-2.5 stroke-[3]" />
                </div>
                <span
                  className={cn(
                    "transition-colors",
                    criterion.valid
                      ? "text-foreground font-medium"
                      : "text-muted-foreground",
                  )}
                >
                  {criterion.label}
                </span>
              </div>
            ))}
          </FramePanel>
        </Frame>

        {/* Password Match Notice */}
        {formData.confirmPassword.length > 0 && (
          <div
            className={cn(
              "text-xs font-medium flex items-center gap-1.5 transition-colors",
              passwordsMatch ? "text-foreground" : "text-destructive",
            )}
          >
            {passwordsMatch ? (
              <>
                <Check className="size-3.5 stroke-[2.5] text-primary" />
                <span>Passwords match</span>
              </>
            ) : (
              <>
                <AlertCircle className="size-3.5" />
                <span>Passwords do not match</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-3">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onBack}
          disabled={isSubmitting}
          className="cursor-pointer transition-colors"
        >
          <ArrowLeft className="size-3.5 mr-1.5" />
          <span>Back</span>
        </Button>

        <Button
          type="submit"
          size="lg"
          disabled={!canSubmit || isSubmitting}
          className="flex-1 font-medium shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ShieldCheck className="size-4" />
          )}
          <span>Continue</span>
        </Button>
      </div>
    </form>
  );
};

export default OnboardingProfileStep;
