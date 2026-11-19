import React, { useState, useId } from "react";
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  KeyRound,
  AlertCircle,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  LogOut,
  User,
  Phone,
  BadgeAlert,
} from "lucide-react";

export interface PasswordAndProfileSubmitPayload {
  password: string;
  confirmPassword: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  phoneNumber?: string;
  employeeId?: string;
}

interface PasswordStepProps {
  currentUser?: any;
  isSuccess: boolean;
  errorMessage: string | null;
  isSubmitting: boolean;
  onSubmit: (data: PasswordAndProfileSubmitPayload) => Promise<void> | void;
  onBack: () => void;
  onLogout: () => void;
}

export const PasswordStep: React.FC<PasswordStepProps> = ({
  currentUser,
  isSuccess,
  errorMessage,
  isSubmitting,
  onSubmit,
  onBack,
  onLogout,
}) => {
  // Password states
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Profile states (pre-populated if existing)
  const [firstName, setFirstName] = useState(currentUser?.firstName || "");
  const [middleName, setMiddleName] = useState(currentUser?.middleName || "");
  const [lastName, setLastName] = useState(currentUser?.lastName || "");
  const [phoneNumber, setPhoneNumber] = useState(
    currentUser?.phoneNumber && currentUser.phoneNumber !== "N/A"
      ? currentUser.phoneNumber
      : "",
  );
  const [employeeId, setEmployeeId] = useState(currentUser?.employeeId || "");

  const newPasswordId = useId();
  const confirmPasswordId = useId();
  const firstNameId = useId();
  const middleNameId = useId();
  const lastNameId = useId();
  const phoneId = useId();
  const employeeIdFieldId = useId();

  // Password criteria verification
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const validCount = [
    hasMinLength,
    hasUppercase,
    hasLowercase,
    hasNumber,
    hasSpecial,
  ].filter(Boolean).length;

  const isPasswordValid = validCount === 5 && passwordsMatch;
  const isProfileValid = firstName.trim().length > 0 && lastName.trim().length > 0;
  const canSubmit = isPasswordValid && isProfileValid && !isSubmitting;

  const getStrengthLabel = () => {
    if (password.length === 0)
      return {
        label: "Not entered",
        color: "bg-muted text-muted-foreground",
        width: "0%",
      };
    if (validCount <= 2)
      return { label: "Weak", color: "bg-rose-500 text-rose-500", width: "25%" };
    if (validCount <= 4)
      return {
        label: "Moderate",
        color: "bg-amber-500 text-amber-500",
        width: "65%",
      };
    return {
      label: "Strong",
      color: "bg-emerald-500 text-emerald-500",
      width: "100%",
    };
  };

  const strength = getStrengthLabel();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      password,
      confirmPassword,
      firstName: firstName.trim(),
      middleName: middleName.trim() || undefined,
      lastName: lastName.trim(),
      phoneNumber: phoneNumber.trim() || undefined,
      employeeId: employeeId.trim() || undefined,
    });
  };

  if (isSuccess) {
    return (
      <div className="p-6 sm:p-7 flex flex-col items-center justify-center text-center space-y-4 py-12 animate-in fade-in zoom-in-95 duration-200">
        <div className="size-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-9 stroke-[2.5]" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-foreground">
            Account Setup Completed!
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md">
            Your new permanent password and official profile details have been
            saved. Welcome to your institutional dashboard!
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-primary font-medium">
          <Loader2 className="size-4 animate-spin" />
          <span>Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
      <ScrollArea className="flex-1 min-h-0 overflow-y-auto">
        <div className="p-6 sm:p-7 flex flex-col space-y-5 animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <KeyRound className="size-6 stroke-[2.2]" />
            </div>
            <div>
              <DialogHeader className="p-0 gap-0.5 text-left">
                <DialogTitle className="text-base sm:text-lg font-bold text-foreground">
                  Set Password & Complete Profile
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Establish a permanent password and confirm your institutional profile information.
                </DialogDescription>
              </DialogHeader>
            </div>
          </div>

          {/* Alert Notice */}
          <div className="p-4 rounded-md border border-amber-500/30 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-300 space-y-1.5 leading-relaxed">
            <div className="flex items-center gap-1.5 font-bold text-foreground">
              <BadgeAlert className="size-4 text-amber-600 dark:text-amber-400" />
              <span>Initial Account Onboarding</span>
            </div>
            <p className="text-muted-foreground text-[11px]">
              Since you were invited via email, university security policy requires you to replace your temporary password with a secure permanent password and verify your profile details before accessing the system.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-md bg-destructive/10 border border-destructive/25 text-destructive flex items-start gap-2.5 text-xs animate-in fade-in duration-150">
              <AlertCircle className="size-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Section 1: Password Fields */}
          <div className="rounded-md border border-border/70 bg-card p-4 space-y-3.5">
            <div className="flex items-center gap-2 border-b border-border/60 pb-2">
              <KeyRound className="size-4 text-primary" />
              <h4 className="text-xs font-semibold text-foreground">
                1. Security Credentials
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor={newPasswordId}
                  className="text-xs font-semibold text-foreground"
                >
                  New Permanent Password <span className="text-destructive">*</span>
                </Label>
                <InputGroup className="bg-background">
                  <InputGroupInput
                    id={newPasswordId}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="text-xs"
                    autoComplete="new-password"
                  />
                  <InputGroupAddon align="inline-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="size-7 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </Button>
                  </InputGroupAddon>
                </InputGroup>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor={confirmPasswordId}
                  className="text-xs font-semibold text-foreground"
                >
                  Confirm Password <span className="text-destructive">*</span>
                </Label>
                <InputGroup className="bg-background">
                  <InputGroupInput
                    id={confirmPasswordId}
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="text-xs"
                    autoComplete="new-password"
                  />
                  <InputGroupAddon align="inline-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="size-7 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </Button>
                  </InputGroupAddon>
                </InputGroup>
              </div>
            </div>

            {/* Strength Indicator */}
            {password.length > 0 && (
              <div className="space-y-1 pt-0.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Strength:</span>
                  <span className={`font-semibold ${strength.color}`}>
                    {strength.label}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-[width,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      validCount <= 2
                        ? "bg-rose-500"
                        : validCount <= 4
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                    }`}
                    style={{ width: strength.width }}
                  />
                </div>
              </div>
            )}

            {/* Requirements grid */}
            <div className="rounded-md border border-border/70 bg-muted/20 p-2.5 space-y-1 text-[11px]">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 text-muted-foreground">
                <div
                  className={`flex items-center gap-1.5 ${
                    hasMinLength
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : ""
                  }`}
                >
                  <Check
                    className={`size-3 stroke-[3] ${
                      hasMinLength ? "opacity-100" : "opacity-30"
                    }`}
                  />
                  <span>8+ characters</span>
                </div>
                <div
                  className={`flex items-center gap-1.5 ${
                    hasUppercase
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : ""
                  }`}
                >
                  <Check
                    className={`size-3 stroke-[3] ${
                      hasUppercase ? "opacity-100" : "opacity-30"
                    }`}
                  />
                  <span>Uppercase (A-Z)</span>
                </div>
                <div
                  className={`flex items-center gap-1.5 ${
                    hasLowercase
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : ""
                  }`}
                >
                  <Check
                    className={`size-3 stroke-[3] ${
                      hasLowercase ? "opacity-100" : "opacity-30"
                    }`}
                  />
                  <span>Lowercase (a-z)</span>
                </div>
                <div
                  className={`flex items-center gap-1.5 ${
                    hasNumber
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : ""
                  }`}
                >
                  <Check
                    className={`size-3 stroke-[3] ${
                      hasNumber ? "opacity-100" : "opacity-30"
                    }`}
                  />
                  <span>Number (0-9)</span>
                </div>
                <div
                  className={`flex items-center gap-1.5 ${
                    hasSpecial
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : ""
                  }`}
                >
                  <Check
                    className={`size-3 stroke-[3] ${
                      hasSpecial ? "opacity-100" : "opacity-30"
                    }`}
                  />
                  <span>Special symbol</span>
                </div>
                <div
                  className={`flex items-center gap-1.5 ${
                    passwordsMatch
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : ""
                  }`}
                >
                  <Check
                    className={`size-3 stroke-[3] ${
                      passwordsMatch ? "opacity-100" : "opacity-30"
                    }`}
                  />
                  <span>Passwords match</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Profile Information Fields */}
          <div className="rounded-md border border-border/70 bg-card p-4 space-y-3.5">
            <div className="flex items-center gap-2 border-b border-border/60 pb-2">
              <User className="size-4 text-primary" />
              <h4 className="text-xs font-semibold text-foreground">
                2. Official Profile Information
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor={firstNameId}
                  className="text-xs font-semibold text-foreground"
                >
                  First Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id={firstNameId}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Maria"
                  className="text-xs"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor={middleNameId}
                  className="text-xs font-semibold text-foreground"
                >
                  Middle Name <span className="text-muted-foreground text-[10px]">(Optional)</span>
                </Label>
                <Input
                  id={middleNameId}
                  value={middleName}
                  onChange={(e) => setMiddleName(e.target.value)}
                  placeholder="e.g. Santos"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor={lastNameId}
                  className="text-xs font-semibold text-foreground"
                >
                  Last Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id={lastNameId}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Cruz"
                  className="text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <Label
                  htmlFor={phoneId}
                  className="text-xs font-semibold text-foreground flex items-center gap-1"
                >
                  <Phone className="size-3 text-muted-foreground" />
                  <span>Contact Phone Number</span>
                </Label>
                <Input
                  id={phoneId}
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. 09171234567"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor={employeeIdFieldId}
                  className="text-xs font-semibold text-foreground"
                >
                  Employee / Partner ID
                </Label>
                <Input
                  id={employeeIdFieldId}
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="e.g. EMP-10023"
                  className="text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Footer Actions */}
      <div className="p-4 sm:px-6 border-t border-border bg-card shrink-0 flex items-center justify-between">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBack}
          disabled={isSubmitting}
          className="text-xs gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back</span>
        </Button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLogout}
            disabled={isSubmitting}
            className="text-xs text-muted-foreground hover:text-foreground h-8 gap-1.5 cursor-pointer"
          >
            <LogOut className="size-3.5" />
            <span>Log Out</span>
          </Button>

          <Button
            type="submit"
            size="sm"
            disabled={!canSubmit}
            className="text-xs font-semibold gap-2 shadow-xs cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Saving Setup...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="size-3.5" />
                <span>Save & Complete Setup</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default PasswordStep;
