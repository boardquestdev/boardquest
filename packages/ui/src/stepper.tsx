import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "cn";

export interface StepIndicators {
  active?: React.ReactNode;
  completed?: React.ReactNode;
  inactive?: React.ReactNode;
  loading?: React.ReactNode;
}

interface StepperContextValue {
  value: number;
  onValueChange?: (value: number) => void;
  orientation: "horizontal" | "vertical";
  indicators?: StepIndicators;
}

const StepperContext = React.createContext<StepperContextValue | null>(null);

function useStepperContext() {
  const context = React.useContext(StepperContext);
  if (!context) {
    throw new Error("Stepper compound components must be used within a <Stepper>");
  }
  return context;
}

export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  orientation?: "horizontal" | "vertical";
  indicators?: StepIndicators;
}

export function Stepper({
  value: controlledValue,
  defaultValue = 1,
  onValueChange,
  orientation = "horizontal",
  indicators,
  className,
  children,
  ...props
}: StepperProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const activeValue = isControlled ? controlledValue : uncontrolledValue;

  const handleValueChange = React.useCallback(
    (newValue: number) => {
      if (!isControlled) {
        setUncontrolledValue(newValue);
      }
      onValueChange?.(newValue);
    },
    [isControlled, onValueChange],
  );

  return (
    <StepperContext.Provider
      value={{
        value: activeValue,
        onValueChange: handleValueChange,
        orientation,
        indicators,
      }}
    >
      <div
        data-slot="stepper"
        data-orientation={orientation}
        className={cn(
          "w-full",
          orientation === "vertical" ? "flex flex-col" : "flex flex-col",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </StepperContext.Provider>
  );
}

export function StepperNav({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  const { orientation } = useStepperContext();
  return (
    <nav
      data-slot="stepper-nav"
      aria-label="Steps"
      className={cn(
        orientation === "vertical"
          ? "flex flex-col gap-0"
          : "flex items-center justify-between w-full",
        className,
      )}
      {...props}
    >
      {children}
    </nav>
  );
}

interface StepperItemContextValue {
  step: number;
  isActive: boolean;
  isCompleted: boolean;
  isDisabled: boolean;
  isLoading: boolean;
}

const StepperItemContext = React.createContext<StepperItemContextValue | null>(null);

function useStepperItemContext() {
  const context = React.useContext(StepperItemContext);
  if (!context) {
    throw new Error("Stepper item subcomponents must be used within a <StepperItem>");
  }
  return context;
}

export interface StepperItemProps extends React.HTMLAttributes<HTMLDivElement> {
  step: number;
  completed?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

export function StepperItem({
  step,
  completed,
  disabled = false,
  loading = false,
  className,
  children,
  ...props
}: StepperItemProps) {
  const { value, orientation } = useStepperContext();
  const isActive = value === step;
  const isCompleted = completed ?? value > step;

  return (
    <StepperItemContext.Provider
      value={{
        step,
        isActive,
        isCompleted,
        isDisabled: disabled,
        isLoading: loading,
      }}
    >
      <div
        data-slot="stepper-item"
        data-step={step}
        data-state={isActive ? "active" : isCompleted ? "completed" : "inactive"}
        className={cn(
          "group/stepper-item flex",
          orientation === "vertical"
            ? "items-start gap-3.5 relative"
            : "items-center flex-1 last:flex-initial",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </StepperItemContext.Provider>
  );
}

export interface StepperTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  render?: React.ReactElement;
}

export function StepperTrigger({
  className,
  children,
  onClick,
  ...props
}: StepperTriggerProps) {
  const { onValueChange } = useStepperContext();
  const { step, isDisabled, isActive } = useStepperItemContext();

  return (
    <button
      type="button"
      data-slot="stepper-trigger"
      disabled={isDisabled}
      aria-current={isActive ? "step" : undefined}
      onClick={(e) => {
        onClick?.(e);
        if (!isDisabled && onValueChange) {
          onValueChange(step);
        }
      }}
      className={cn(
        "flex items-start gap-3.5 text-left w-full cursor-pointer disabled:cursor-not-allowed group-data-[state=inactive]/stepper-item:opacity-85 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function StepperIndicator({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { indicators } = useStepperContext();
  const { step, isActive, isCompleted, isLoading } = useStepperItemContext();

  let content: React.ReactNode = children ?? step;
  if (isLoading && indicators?.loading) {
    content = indicators.loading;
  } else if (isCompleted) {
    content = indicators?.completed ?? <Check className="size-3 stroke-[2.5]" />;
  } else if (isActive && indicators?.active) {
    content = indicators.active;
  } else if (!isActive && !isCompleted && indicators?.inactive) {
    content = indicators.inactive;
  }

  return (
    <div
      data-slot="stepper-indicator"
      className={cn(
        "size-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors",
        isActive
          ? "bg-primary text-primary-foreground font-bold shadow-xs ring-4 ring-primary/20"
          : isCompleted
            ? "bg-primary/15 text-primary border border-primary/30"
            : "border border-border text-muted-foreground bg-muted/40",
        className,
      )}
      {...props}
    >
      {content}
    </div>
  );
}

export function StepperSeparator({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { orientation } = useStepperContext();
  const { isCompleted } = useStepperItemContext();

  return (
    <div
      data-slot="stepper-separator"
      aria-hidden="true"
      className={cn(
        "transition-colors",
        orientation === "vertical"
          ? cn("w-px h-10 my-1 ml-[11px]", isCompleted ? "bg-primary/50" : "bg-border")
          : cn("h-px flex-1 mx-2", isCompleted ? "bg-primary/50" : "bg-border"),
        className,
      )}
      {...props}
    />
  );
}

export function StepperTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  const { isActive } = useStepperItemContext();
  return (
    <h3
      data-slot="stepper-title"
      className={cn(
        "text-xs transition-colors",
        isActive ? "text-foreground font-semibold" : "text-muted-foreground font-medium",
        className,
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

export function StepperDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="stepper-description"
      className={cn("text-[11px] text-muted-foreground/80 leading-snug", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export function StepperPanel({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-slot="stepper-panel" className={cn("w-full", className)} {...props}>
      {children}
    </div>
  );
}

export interface StepperContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  forceMount?: boolean;
}

export function StepperContent({
  value: stepValue,
  forceMount = false,
  className,
  children,
  ...props
}: StepperContentProps) {
  const { value } = useStepperContext();
  if (value !== stepValue && !forceMount) {
    return null;
  }
  return (
    <div
      data-slot="stepper-content"
      hidden={value !== stepValue}
      className={cn("w-full animate-in fade-in duration-200", className)}
      {...props}
    >
      {children}
    </div>
  );
}
