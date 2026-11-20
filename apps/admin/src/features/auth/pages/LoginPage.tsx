import { useState, useEffect, useCallback } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeClosed,
  AlertCircle,
  ShieldAlert,
  UserX,
} from "lucide-react";
import useAuth from "@/hooks/useAuth";
import { AxiosInstance } from "@/utils/AxiosInstance";
import type { LoginRequest } from "@/types/types";
import boardQuestLogo from "@/assets/boardquest.png";
import swuLogo from "@/assets/swu-logo.png";
import medtechLogo from "@/assets/medtech_logo.jpg";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function LoginPage() {
  const { auth, login, loginMutation } = useAuth();
  const location = useLocation();
  const isAuthenticated = Boolean(auth?.accessToken);

  const stateFrom = (location.state as any)?.from;
  const rawFrom = typeof stateFrom === "string" ? stateFrom : stateFrom?.pathname;
  const target = (!rawFrom || rawFrom === "/login" || rawFrom.startsWith("/login")) ? "/" : rawFrom;

  const [loginInputs, setLoginInputs] = useState<LoginRequest>({
    email: "",
    password: "",
  });

  const [togglePassword, setTogglePassword] = useState(false);
  const [isDeactivatedDialogOpen, setIsDeactivatedDialogOpen] = useState(false);
  const [deactivatedMsg, setDeactivatedMsg] = useState(
    "Your account has been deactivated. Please contact your system administrator or Dean for assistance."
  );

  // Pre-warm the backend on Render immediately so it wakes up while the user types credentials
  const handleWarmup = useCallback(() => {
    AxiosInstance.get("/health").catch(() => {});
  }, []);

  useEffect(() => {
    handleWarmup();
  }, [handleWarmup]);

  if (isAuthenticated) {
    const currentUser = auth?.data?.user || auth?.user;
    const userRole = String(currentUser?.role || "").toUpperCase();
    const isFacultyRole = ["DEAN", "TEAMLEAD", "TEACHER"].includes(userRole);
    if (isFacultyRole && currentUser?.mustChangePassword === true) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(loginInputs);
    } catch (err: unknown) {
      const errorObj = err as {
        response?: { status?: number; data?: { message?: string } };
        message?: string;
      };
      const status = errorObj?.response?.status;
      const message =
        errorObj?.response?.data?.message ||
        (err instanceof Error ? err.message : "") ||
        "";
      if (status === 403 || message.toLowerCase().includes("deactivated")) {
        if (message) setDeactivatedMsg(message);
        setIsDeactivatedDialogOpen(true);
      }
    }
  };

  const isLoginInvalid = loginMutation.isError && !isDeactivatedDialogOpen;

  const getErrorMessage = () => {
    const errorObj = loginMutation.error as {
      response?: { data?: { message?: string } };
      message?: string;
    } | null;
    const msg = errorObj?.response?.data?.message || errorObj?.message || "";
    if (
      !msg ||
      msg.includes("invocation") ||
      msg.includes("Prisma") ||
      msg.includes("Internal Server")
    ) {
      return "Invalid email or password. Please check your credentials and try again.";
    }
    return msg;
  };

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-muted/40 p-4 sm:p-6 md:p-10">
      <div className="flex w-full max-w-sm sm:max-w-md flex-col gap-6">
        {/* Login Card */}
        <Card className="w-full max-w-sm shadow-lg border-border/80 pt-10">
          <CardHeader className="flex flex-col items-center text-center gap-2 pb-2">
            <Link
              to="/"
              className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
            >
              <img
                src={boardQuestLogo}
                alt="BoardQuest Logo"
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </Link>
            <div className="flex flex-col gap-1">
              <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight">
                Welcome back
              </CardTitle>
              <CardDescription>
                Enter your credentials to access your portal
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <FieldGroup>
                {/* Email Field */}
                <Field data-invalid={isLoginInvalid || undefined}>
                  <FieldLabel htmlFor="admin-email">Email address</FieldLabel>
                  <InputGroup className="h-9">
                    <InputGroupAddon align="inline-start">
                      <Mail />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="admin-email"
                      type="email"
                      required
                      placeholder="admin@swumedtech.edu.ph"
                      value={loginInputs.email}
                      aria-invalid={isLoginInvalid || undefined}
                      onFocus={handleWarmup}
                      onChange={(e) =>
                        setLoginInputs((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                    />
                  </InputGroup>
                </Field>

                {/* Password Field */}
                <Field data-invalid={isLoginInvalid || undefined}>
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor="admin-password">Password</FieldLabel>
                    <Link
                      to="/forgot-password"
                      className="text-xs text-muted-foreground hover:text-primary transition-colors underline-offset-4 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <InputGroup className="h-9">
                    <InputGroupAddon align="inline-start">
                      <Lock />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="admin-password"
                      type={togglePassword ? "text" : "password"}
                      required
                      placeholder="••••••••"
                      value={loginInputs.password}
                      aria-invalid={isLoginInvalid || undefined}
                      onChange={(e) =>
                        setLoginInputs((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setTogglePassword((prev) => !prev)}
                        aria-label={
                          togglePassword ? "Hide password" : "Show password"
                        }
                      >
                        {togglePassword ? <Eye /> : <EyeClosed />}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                {/* Error Callout */}
                {isLoginInvalid && (
                  <Alert variant="destructive">
                    <AlertCircle />
                    <AlertDescription>{getErrorMessage()}</AlertDescription>
                  </Alert>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="lg"
                  className="w-full cursor-pointer font-medium"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? (
                    <>
                      <Spinner data-icon="inline-start" />
                      Signing in...
                    </>
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </FieldGroup>
            </form>
          </CardContent>

          {/* Institutional Branding Footer */}
          <CardFooter className="flex items-center justify-center gap-3 border-t bg-muted/20 py-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <img
                src={swuLogo}
                alt="Southwestern University PHINMA"
                className="size-5 rounded-full object-contain"
              />
              <span className="font-medium text-foreground/80">SWU PHINMA</span>
            </div>
            <Separator orientation="vertical" className="h-4" />
            <div className="flex items-center gap-2">
              <img
                src={medtechLogo}
                alt="Medical Technology Department"
                className="size-5 rounded object-contain"
              />
              <span>Medical Technology</span>
            </div>
          </CardFooter>
        </Card>

        {/* Page Footer */}
        <footer className="text-center w-full max-w-sm text-xs text-muted-foreground select-none">
          <p className="tracking-wide">
            &copy; {new Date().getFullYear()}{" "}
            <span className="font-semibold text-foreground/80">BoardQuest</span>
            . All rights reserved.
          </p>
        </footer>
      </div>

      {/* Account Deactivated Notification Modal Dialog */}
      <AlertDialog
        open={isDeactivatedDialogOpen}
        onOpenChange={setIsDeactivatedDialogOpen}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <UserX />
            </AlertDialogMedia>
            <AlertDialogTitle>Account Deactivated</AlertDialogTitle>
            <AlertDialogDescription>
              Your account is currently{" "}
              <strong className="text-destructive font-semibold">
                deactivated
              </strong>
              . You cannot access the BoardQuest administrative platform while
              your status is inactive.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <Alert className="my-2">
            <ShieldAlert />
            <AlertDescription className="text-xs leading-relaxed">
              {deactivatedMsg.includes("administrator")
                ? deactivatedMsg
                : "Please contact your system administrator or Dean to restore access to your account."}
            </AlertDescription>
          </Alert>

          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => setIsDeactivatedDialogOpen(false)}
              className="w-full sm:w-auto"
            >
              Understood
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default LoginPage;
