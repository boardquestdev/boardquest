import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const frameVariants = cva(
  "group/frame flex flex-col w-full text-foreground [--frame-radius:var(--radius-xl)]",
  {
    variants: {
      variant: {
        default: "border border-border bg-card shadow-xs rounded-[var(--frame-radius)]",
        ghost: "bg-transparent",
      },
      spacing: {
        sm: "p-2 gap-2 [--frame-px:8px]",
        default: "p-4 gap-4 [--frame-px:16px]",
        lg: "p-6 gap-6 [--frame-px:24px]",
      },
      dense: {
        true: "p-0 gap-0",
      },
    },
    defaultVariants: {
      variant: "default",
      spacing: "default",
      dense: false,
    },
  }
)

export interface FrameProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof frameVariants> {
  stacked?: boolean
}

function Frame({
  className,
  variant = "default",
  spacing = "default",
  dense = false,
  stacked = false,
  ...props
}: FrameProps) {
  return (
    <div
      data-slot="frame"
      data-variant={variant}
      data-spacing={spacing}
      data-dense={dense}
      data-stacked={stacked}
      className={cn(
        frameVariants({ variant, spacing, dense }),
        stacked && "divide-y divide-border [&>[data-slot=frame-panel]]:rounded-none [&>[data-slot=frame-panel]:first-child]:rounded-t-[var(--frame-radius)] [&>[data-slot=frame-panel]:last-child]:rounded-b-[var(--frame-radius)]",
        className
      )}
      {...props}
    />
  )
}

function FramePanel({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="frame-panel"
      className={cn(
        "group/frame-panel flex flex-col overflow-hidden bg-card text-card-foreground rounded-[calc(var(--frame-radius)-var(--frame-px,16px)-1px)]",
        className
      )}
      {...props}
    />
  )
}

function FrameHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="frame-header"
      className={cn(
        "flex flex-col gap-1 p-4 pb-3 border-b border-border/80",
        className
      )}
      {...props}
    />
  )
}

function FrameTitle({
  className,
  ...props
}: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="frame-title"
      className={cn(
        "text-sm font-semibold tracking-tight text-foreground",
        className
      )}
      {...props}
    />
  )
}

function FrameDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="frame-description"
      className={cn("text-xs text-muted-foreground leading-normal", className)}
      {...props}
    />
  )
}

function FrameFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="frame-footer"
      className={cn(
        "flex items-center justify-between gap-3 p-3 px-4 border-t border-border/80 bg-muted/20 text-xs text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Frame,
  FramePanel,
  FrameHeader,
  FrameTitle,
  FrameDescription,
  FrameFooter,
  frameVariants,
}
