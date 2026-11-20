import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeClosed,
  AlertCircle,
  ShieldAlert,
  UserX,
} from "lucide-react";
import { useReviewCenterAuth } from "@/hooks/useReviewCenterAuth";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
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

export function ReviewCenterLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const stateFrom = (location.state as any)?.from;
  const rawFrom = typeof stateFrom === "string" ? stateFrom : stateFrom?.pathname;
  const target = (!rawFrom || rawFrom === "/login" || rawFrom.startsWith("/login")) ? "/" : rawFrom;
  const { user, login, isLoading } = useReviewCenterAuth();

  const [loginInputs, setLoginInputs] = useState({
    email: "",
    password: "",
  });

  const [togglePassword, setTogglePassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isDeactivatedDialogOpen, setIsDeactivatedDialogOpen] = useState(false);
  const [deactivatedMsg, setDeactivatedMsg] = useState(
    "Your partner account has been deactivated. Please contact your system administrator or Dean for assistance."
  );

  useEffect(() => {
    if (user && !isLoading) {
      navigate(target, { replace: true });
    }
  }, [user, isLoading, navigate, target]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    try {
      await login(loginInputs);
      navigate(target, { replace: true });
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
      } else {
        if (
          !message ||
          message.includes("invocation") ||
          message.includes("Prisma") ||
          message.includes("Internal Server")
        ) {
          setLocalError(
            "Invalid email or password. Please check your credentials and try again."
          );
        } else {
          setLocalError(message);
        }
      }
    }
  };

  const isLoginInvalid = Boolean(localError) && !isDeactivatedDialogOpen;

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-muted/40 p-4 sm:p-6 md:p-10">
      <div className="flex w-full max-w-sm sm:max-w-md flex-col gap-6">
        {/* Login Card */}
        <Card className="shadow-lg border-border/80">
          <CardHeader className="flex flex-col items-center text-center gap-2 pb-2">
            <Link to="/" className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
              <img
                src={boardQuestLogo}
                alt="BoardQuest Logo"
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </Link>
            <div className="flex flex-col gap-1">
              <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight">
                Review Center Portal
              </CardTitle>
              <CardDescription>
                Enter your credentials to access your partner portal
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <FieldGroup>
                {/* Email Field */}
                <Field data-invalid={isLoginInvalid || undefined}>
                  <FieldLabel htmlFor="input-email">Email address</FieldLabel>
                  <InputGroup className="h-9">
                    <InputGroupAddon align="inline-start">
                      <Mail />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="input-email"
                      type="email"
                      required
                      placeholder="rep@reviewcenter.edu.ph"
                      value={loginInputs.email}
                      aria-invalid={isLoginInvalid || undefined}
                      onChange={(e) => {
                        setLoginInputs((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }));
                        if (localError) setLocalError(null);
                      }}
                    />
                  </InputGroup>
                </Field>

                {/* Password Field */}
                <Field data-invalid={isLoginInvalid || undefined}>
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor="input-password">Password</FieldLabel>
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
                      id="input-password"
                      type={togglePassword ? "text" : "password"}
                      required
                      placeholder="••••••••"
                      value={loginInputs.password}
                      aria-invalid={isLoginInvalid || undefined}
                      onChange={(e) => {
                        setLoginInputs((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }));
                        if (localError) setLocalError(null);
                      }}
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

                {/* Error Callout */}
                {isLoginInvalid && (
                  <Alert variant="destructive">
                    <AlertCircle />
                    <AlertDescription>{localError}</AlertDescription>
                  </Alert>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="lg"
                  className="w-full cursor-pointer font-medium"
                  disabled={isLoading}
                >
                  {isLoading ? (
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
        </Card>

        {/* Page Footer */}
        <footer className="text-center text-xs text-muted-foreground select-none">
          <p className="tracking-wide">
            &copy; {new Date().getFullYear()}{" "}
            <span className="font-semibold text-foreground/80">BoardQuest</span>. All rights reserved.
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
              Your partner account is currently{" "}
              <strong className="text-destructive font-semibold">deactivated</strong>. You cannot access the BoardQuest review center platform while your status is inactive.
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

export default ReviewCenterLoginPage;
