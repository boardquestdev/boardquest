import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import {
  Lock,
  Eye,
  EyeClosed,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import boardQuestLogo from "@/assets/boardquest.png";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AxiosInstance } from "@/utils/AxiosInstance";
import { showFeedback } from "@/components/modal";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [isVerifyingToken, setIsVerifyingToken] = useState<boolean>(Boolean(token));
  const [tokenError, setTokenError] = useState<string | null>(
    !token
      ? "This password reset link is invalid or missing a token. Please request a new reset email."
      : null
  );
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [togglePassword, setTogglePassword] = useState(false);
  const [toggleConfirmPassword, setToggleConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Validate the reset token as soon as the page is accessed
  useEffect(() => {
    if (!token) {
      setIsVerifyingToken(false);
      setTokenError(
        "This password reset link is invalid or missing a token. Please request a new reset email."
      );
      return;
    }

    let isMounted = true;
    setIsVerifyingToken(true);
    setTokenError(null);

    AxiosInstance.get("/auth/verify-reset-token", {
      params: { token },
    })
      .then(() => {
        if (isMounted) {
          setIsVerifyingToken(false);
          setTokenError(null);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          const errorObj = err as { response?: { data?: { message?: string } } };
          const message =
            errorObj.response?.data?.message ||
            "This password reset link is invalid, has expired (5-minute limit), or has already been used.";
          setTokenError(message);
          setIsVerifyingToken(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      showFeedback.error("Invalid or missing password reset token.");
      return;
    }

    if (newPassword.length < 6) {
      showFeedback.error("Password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      showFeedback.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await AxiosInstance.post("/auth/reset-password", {
        token,
        newPassword,
        confirmPassword,
      });
      setIsSuccess(true);
      showFeedback.success("Password reset successful!");
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { message?: string } } };
      const errorMsg =
        errorObj.response?.data?.message ||
        "Failed to reset password. The link may have expired or was already used.";
      showFeedback.error(errorMsg);
      if (
        errorMsg.toLowerCase().includes("expired") ||
        errorMsg.toLowerCase().includes("already") ||
        errorMsg.toLowerCase().includes("invalid")
      ) {
        setTokenError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-muted/40 p-4 sm:p-6 md:p-10">
      <div className="flex w-full max-w-sm sm:max-w-md flex-col gap-6">
        {/* Card */}
        <Card className="w-full max-w-sm shadow-lg border-border/80">
          <div className="flex justify-center pt-6 pb-0 px-6">
            <Link to="/" className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
              <img
                src={boardQuestLogo}
                alt="BoardQuest Logo"
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </Link>
          </div>

          {/* 1. Verifying Token State */}
          {isVerifyingToken ? (
            <CardContent className="flex flex-col items-center text-center gap-4 py-8">
              <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Spinner size="md" />
              </div>
              <CardTitle className="text-xl font-bold tracking-tight">
                Verifying reset link
              </CardTitle>
              <CardDescription>
                Validating your security link. Please wait a moment...
              </CardDescription>
            </CardContent>
          ) : tokenError ? (
            /* 2. Token Error State */
            <>
              <CardHeader className="text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-2">
                  <AlertTriangle className="size-6" />
                </div>
                <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight text-destructive">
                  Link expired or invalid
                </CardTitle>
                <CardDescription className="max-w-[320px] mx-auto">
                  {tokenError}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="w-full cursor-pointer"
                >
                  Request new link
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/login")}
                  className="w-full cursor-pointer"
                >
                  Back to log in
                </Button>
              </CardContent>
            </>
          ) : isSuccess ? (
            /* 3. Password Successfully Reset State */
            <>
              <CardHeader className="text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-2">
                  <CheckCircle2 className="size-6" />
                </div>
                <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight">
                  Password reset successful
                </CardTitle>
                <CardDescription>
                  Your password has been updated. You can now sign in with your new credentials.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="w-full cursor-pointer"
                >
                  Proceed to log in
                </Button>
              </CardContent>
            </>
          ) : (
            /* 4. Active Reset Password Form */
            <>
              <CardHeader className="text-center">
                <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight">
                  Set new password
                </CardTitle>
                <CardDescription>
                  Enter your new password to restore access to your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <FieldGroup>
                    {/* New Password */}
                    <Field>
                      <FieldLabel htmlFor="new-password">New password</FieldLabel>
                      <InputGroup className="h-9">
                        <InputGroupAddon align="inline-start">
                          <Lock />
                        </InputGroupAddon>
                        <InputGroupInput
                          id="new-password"
                          type={togglePassword ? "text" : "password"}
                          required
                          placeholder="••••••••"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupButton
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setTogglePassword((prev) => !prev)}
                            aria-label={togglePassword ? "Hide password" : "Show password"}
                          >
                            {togglePassword ? <Eye /> : <EyeClosed />}
                          </InputGroupButton>
                        </InputGroupAddon>
                      </InputGroup>
                    </Field>

                    {/* Confirm Password */}
                    <Field>
                      <FieldLabel htmlFor="confirm-password">Confirm password</FieldLabel>
                      <InputGroup className="h-9">
                        <InputGroupAddon align="inline-start">
                          <Lock />
                        </InputGroupAddon>
                        <InputGroupInput
                          id="confirm-password"
                          type={toggleConfirmPassword ? "text" : "password"}
                          required
                          placeholder="••••••••"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupButton
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setToggleConfirmPassword((prev) => !prev)}
                            aria-label={toggleConfirmPassword ? "Hide password" : "Show password"}
                          >
                            {toggleConfirmPassword ? <Eye /> : <EyeClosed />}
                          </InputGroupButton>
                        </InputGroupAddon>
                      </InputGroup>
                    </Field>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full cursor-pointer font-medium"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Spinner data-icon="inline-start" />
                          Resetting password...
                        </>
                      ) : (
                        "Reset password"
                      )}
                    </Button>

                    <div className="text-center pt-1">
                      <Link
                        to="/login"
                        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors underline-offset-4 hover:underline"
                      >
                        <ArrowLeft className="size-3.5" /> Back to log in
                      </Link>
                    </div>
                  </FieldGroup>
                </form>
              </CardContent>
            </>
          )}
        </Card>

        {/* Footer */}
        <footer className="w-full max-w-sm text-center text-xs text-muted-foreground select-none">
          <p className="tracking-wide">
            &copy; {new Date().getFullYear()}{" "}
            <span className="font-semibold text-foreground/80">BoardQuest</span>. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
