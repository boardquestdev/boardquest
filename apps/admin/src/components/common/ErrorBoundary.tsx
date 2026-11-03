import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackDescription?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  public handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  public handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      const isChunkLoadError =
        this.state.error?.name === "ChunkLoadError" ||
        this.state.error?.message?.includes("Failed to fetch dynamically imported module");

      return (
        <div className="flex min-h-[300px] w-full items-center justify-center p-6">
          <Card className="w-full max-w-lg rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center shadow-xs">
            <CardContent className="space-y-4 p-0 flex flex-col items-center">
              <div className="size-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center">
                <AlertTriangle className="size-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-foreground">
                  {this.props.fallbackTitle ||
                    (isChunkLoadError
                      ? "New App Version Available"
                      : "Something went wrong loading this page")}
                </h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                  {this.props.fallbackDescription ||
                    (isChunkLoadError
                      ? "A newer version of the admin dashboard has been deployed. Please reload the page to continue."
                      : this.state.error?.message ||
                        "An unexpected error occurred while rendering this component.")}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={this.handleRetry}
                  className="h-8 px-3.5 text-xs font-semibold gap-1.5 rounded-xl border-border cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Try Again</span>
                </Button>
                <Button
                  size="sm"
                  variant="default"
                  onClick={this.handleReload}
                  className="h-8 px-3.5 text-xs font-semibold gap-1.5 rounded-xl cursor-pointer"
                >
                  <RefreshCw className="size-3.5" />
                  <span>Reload Page</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

