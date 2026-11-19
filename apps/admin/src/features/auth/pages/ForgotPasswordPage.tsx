import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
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
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AxiosInstance } from "@/utils/AxiosInstance";
import { showFeedback } from "@/components/modal";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      await AxiosInstance.post("/auth/forgot-password", { email });
      setIsSubmitted(true);
      showFeedback.success("Password reset link sent to your email!");
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { message?: string } } };
      showFeedback.error(
        errorObj.response?.data?.message || "Failed to send password reset email."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-muted/40 p-4 sm:p-6 md:p-10">
      <div className="flex w-full max-w-sm sm:max-w-md flex-col gap-6">
        {/* Card */}
        <Card className="w-full max-w-sm pt-10 shadow-lg border-border/80">
          {isSubmitted ? (
            <>
              <CardHeader className="flex flex-col items-center text-center gap-2 pb-2">
                <Link to="/" className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md">
                  <img
                    src={boardQuestLogo}
                    alt="BoardQuest Logo"
                    className="h-14 sm:h-16 w-auto object-contain"
                  />
                </Link>
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary mt-1">
                  <CheckCircle2 className="size-6" />
                </div>
                <div className="flex flex-col gap-1">
                  <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight">
                    Check your email
                  </CardTitle>
                  <CardDescription>
                    We have sent password recovery instructions to{" "}
                    <span className="font-semibold text-foreground">{email}</span>.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <Button
                  onClick={() => setIsSubmitted(false)}
                  variant="outline"
                  className="w-full cursor-pointer"
                >
                  Resend email
                </Button>
                <div className="text-center">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors underline-offset-4 hover:underline"
                  >
                    <ArrowLeft className="size-3.5" /> Back to log in
                  </Link>
                </div>
              </CardContent>
            </>
          ) : (
            <>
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
                    Forgot password
                  </CardTitle>
                  <CardDescription>
                    Enter your email to receive a password reset link
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="reset-email">Email address</FieldLabel>
                      <InputGroup className="h-9">
                        <InputGroupAddon align="inline-start">
                          <Mail />
                        </InputGroupAddon>
                        <InputGroupInput
                          id="reset-email"
                          type="email"
                          required
                          placeholder="admin@swumedtech.edu.ph"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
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
                          Sending link...
                        </>
                      ) : (
                        "Send reset link"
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
