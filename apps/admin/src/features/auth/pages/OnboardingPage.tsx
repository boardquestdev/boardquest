import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import { AxiosInstance } from "@/utils/AxiosInstance";
import {
  OnboardingSidebar,
  OnboardingMobileNav,
  OnboardingWelcomeStep,
  OnboardingTermsStep,
  OnboardingProfileStep,
  OnboardingSuccessView,
  type OnboardingStep,
  type OnboardingProfileFormData,
} from "../components/onboarding";

export default function OnboardingPage() {
  const { auth, setAuth, logout } = useAuth();
  const navigate = useNavigate();

  const currentUser = auth?.data?.user || auth?.user;
  const isAuthenticated = Boolean(auth?.accessToken);
  const userRole = String(currentUser?.role || "").toUpperCase();
  const isFacultyRole = ["DEAN", "TEAMLEAD", "TEACHER"].includes(userRole);

  // If not logged in, redirect to login
  if (!isAuthenticated && !currentUser) {
    return <Navigate to="/login" replace />;
  }

  // If already onboarded, redirect to dashboard
  if (currentUser && (!isFacultyRole || currentUser.mustChangePassword === false)) {
    return <Navigate to="/" replace />;
  }

  // Step state
  const initialStep: OnboardingStep = currentUser?.termsAcceptedAt
    ? "password"
    : "welcome";
  const [step, setStep] = useState<OnboardingStep>(initialStep);

  // Step 2: Terms and Privacy states
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [isSavingTerms, setIsSavingTerms] = useState(false);

  // Step 3: Profile & Password states
  const [formData, setFormData] = useState<OnboardingProfileFormData>({
    firstName:
      typeof currentUser?.firstName === "string" ? currentUser.firstName : "",
    middleName:
      typeof currentUser?.middleName === "string" ? currentUser.middleName : "",
    lastName:
      typeof currentUser?.lastName === "string" ? currentUser.lastName : "",
    phoneNumber:
      typeof currentUser?.phoneNumber === "string" &&
      currentUser.phoneNumber !== "N/A"
        ? currentUser.phoneNumber
        : "",
    employeeId:
      typeof currentUser?.employeeId === "string" ? currentUser.employeeId : "",
    password: "",
    confirmPassword: "",
  });

  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChangeField = (
    field: keyof OnboardingProfileFormData,
    value: string,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Step 2 -> Step 3 transition
  const handleAcceptTermsAndProceed = async () => {
    if (!acceptedTerms || !acceptedPrivacy) return;
    setIsSavingTerms(true);
    setErrorMessage(null);

    try {
      const response = await AxiosInstance.post("/auth/accept-terms");
      const updatedUser = response.data?.data?.user;

      setAuth((prev) => ({
        ...prev,
        data: {
          ...prev?.data,
          user: {
            ...prev?.data?.user,
            ...updatedUser,
            termsAcceptedAt: new Date(),
          },
        },
        user: {
          ...(prev?.user || {}),
          ...updatedUser,
          termsAcceptedAt: new Date(),
        },
      }));

      setStep("password");
    } catch (err) {
      console.error("Failed to accept terms:", err);
      // Allow moving ahead so user is not blocked
      setStep("password");
    } finally {
      setIsSavingTerms(false);
    }
  };

  // Step 3 Submission
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingPassword) return;

    setIsSubmittingPassword(true);
    setErrorMessage(null);

    try {
      const response = await AxiosInstance.post("/auth/first-login-setup", {
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        acceptedTerms: true,
        acceptedPrivacyPolicy: true,
        firstName: formData.firstName.trim(),
        middleName: formData.middleName.trim() || undefined,
        lastName: formData.lastName.trim(),
        phoneNumber: formData.phoneNumber.trim() || undefined,
        employeeId: formData.employeeId.trim() || undefined,
      });

      const updatedUser = response.data?.data?.user;
      setIsSuccess(true);

      setTimeout(() => {
        setAuth((prev) => ({
          ...prev,
          data: {
            ...prev?.data,
            user: {
              ...prev?.data?.user,
              ...updatedUser,
              mustChangePassword: false,
            },
          },
          user: {
            ...(prev?.user || {}),
            ...updatedUser,
            mustChangePassword: false,
          },
        }));
        navigate("/", { replace: true });
      }, 1500);
    } catch (err: any) {
      console.error("Onboarding setup failed:", err);
      const apiMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to update credentials and profile. Please ensure requirements are met.";
      setErrorMessage(apiMsg);
    } finally {
      setIsSubmittingPassword(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);
      navigate("/login", { replace: true });
    }
  };

  const displayName =
    currentUser?.firstName || currentUser?.name || "Faculty Member";

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex flex-col md:flex-row relative overflow-hidden font-sans selection:bg-primary selection:text-primary-foreground">
      {/* Dynamic Theme Halftone Dot Matrix in Bottom-Left (Adapts to light & dark theme) */}
      <div
        className="absolute bottom-0 left-0 w-96 h-96 bg-[radial-gradient(currentColor_1px,transparent_1px)] text-border/60 [background-size:16px_16px] [mask-image:radial-gradient(ellipse_65%_65%_at_0%_100%,#000_65%,transparent_100%)] pointer-events-none z-0"
        aria-hidden="true"
      />

      {/* MOBILE NAV: Compact top bar matching reference design (< md) */}
      <OnboardingMobileNav
        currentStep={step}
        isSuccess={isSuccess}
        userRole={userRole}
        onLogout={handleLogout}
      />

      {/* DESKTOP SIDEBAR: Left Rail utilizing ReUI Sidebar & StepperNav (>= md) */}
      <OnboardingSidebar
        currentStep={step}
        isSuccess={isSuccess}
        userRole={userRole}
        userEmail={currentUser?.email}
        onLogout={handleLogout}
      />

      {/* RIGHT CANVAS: Centered Form Viewport matching ReUI Pro block */}
      <main className="flex-1 my-2 sm:my-3 mr-0 md:mr-3 rounded-none md:rounded-2xl bg-card border-0 md:border md:border-border p-6 sm:p-10 md:p-12 flex flex-col justify-between overflow-y-auto shadow-sm z-10">
        <div className="w-full max-w-[480px] sm:max-w-[540px] mx-auto my-auto flex flex-col gap-6 py-4">
          {step === "welcome" && !isSuccess && (
            <OnboardingWelcomeStep
              displayName={displayName}
              userRole={userRole}
              onProceed={() => setStep("terms")}
            />
          )}

          {step === "terms" && !isSuccess && (
            <OnboardingTermsStep
              acceptedTerms={acceptedTerms}
              onAcceptedTermsChange={setAcceptedTerms}
              acceptedPrivacy={acceptedPrivacy}
              onAcceptedPrivacyChange={setAcceptedPrivacy}
              isSavingTerms={isSavingTerms}
              onBack={() => setStep("welcome")}
              onProceed={handleAcceptTermsAndProceed}
            />
          )}

          {step === "password" && !isSuccess && (
            <OnboardingProfileStep
              displayName={displayName}
              userEmail={currentUser?.email}
              userRole={userRole}
              formData={formData}
              onChangeField={handleChangeField}
              errorMessage={errorMessage}
              isSubmitting={isSubmittingPassword}
              onBack={() => setStep("terms")}
              onSubmit={handleFinalSubmit}
            />
          )}

          {isSuccess && (
            <OnboardingSuccessView
              onEnterPortal={() => navigate("/", { replace: true })}
            />
          )}
        </div>
      </main>
    </div>
  );
}
