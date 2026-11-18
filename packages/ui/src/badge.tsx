import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden border border-transparent font-medium whitespace-nowrap transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive text-destructive-foreground [a]:hover:bg-destructive/80",
        "destructive-outline":
          "border-destructive text-destructive dark:border-destructive/40",
        "destructive-light":
          "border-destructive/15 bg-destructive/10 text-destructive-foreground dark:border-destructive/25 dark:bg-destructive/15 dark:text-destructive",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        "primary-outline":
          "border-primary text-primary dark:border-primary/40",
        "primary-light":
          "border-primary/15 bg-primary/10 text-primary dark:border-primary/25 dark:bg-primary/15 dark:text-primary",
        success:
          "border-transparent bg-success text-success-foreground",
        "success-outline":
          "border-success/30 text-success-foreground dark:border-success/40 dark:text-success",
        "success-light":
          "border-success/15 bg-success/10 text-success-foreground dark:border-success/25 dark:bg-success/15 dark:text-success",
        warning:
          "border-transparent bg-warning text-warning-foreground",
        "warning-outline":
          "border-warning/30 text-warning-foreground dark:border-warning/40 dark:text-warning",
        "warning-light":
          "border-warning/15 bg-warning/10 text-warning-foreground dark:border-warning/25 dark:bg-warning/15 dark:text-warning",
        info:
          "border-transparent bg-info text-info-foreground",
        "info-outline":
          "border-info/30 text-info-foreground dark:border-info/40 dark:text-info",
        "info-light":
          "border-info/15 bg-info/10 text-info-foreground dark:border-info/25 dark:bg-info/15 dark:text-info",
        invert:
          "border-transparent bg-invert text-invert-foreground",
        "invert-outline":
          "border-invert text-invert",
        "invert-light":
          "border-invert/15 bg-invert/10 text-invert-foreground",
        muted:
          "border-border bg-muted text-muted-foreground",
      },
      size: {
        default: "h-5 px-2 py-0.5 text-xs",
        xs: "h-4 px-1.5 py-0 text-[10px]",
        sm: "h-4.5 px-2 py-0.5 text-[11px]",
        lg: "h-6 px-2.5 py-1 text-sm",
        xl: "h-7 px-3 py-1.5 text-base",
      },
      radius: {
        default: "rounded-4xl",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      radius: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  size = "default",
  radius = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      data-size={size}
      data-radius={radius}
      className={cn(badgeVariants({ variant, size, radius }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
