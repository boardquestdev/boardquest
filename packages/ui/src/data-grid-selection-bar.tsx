import * as React from "react"
import { cn } from "cn"
import { Button } from "./button"
import { Badge } from "./badge"
import { Separator } from "./separator"
import { X } from "lucide-react"

export interface DataGridSelectionBarProps extends React.ComponentProps<"div"> {
  count: number
  label?: (count: number) => React.ReactNode
  clearLabel?: React.ReactNode
  onClear: () => void
  children?: React.ReactNode
}

export function DataGridSelectionBar({
  count,
  label,
  clearLabel = "Clear",
  onClear,
  children,
  className,
  ...props
}: DataGridSelectionBarProps) {
  if (count <= 0) return null

  return (
    <div
      data-slot="data-grid-selection-bar"
      role="toolbar"
      aria-label="Bulk actions"
      className={cn(
        "fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2.5 px-3.5 py-2 rounded-full border border-border bg-card/95 text-card-foreground shadow-xl backdrop-blur-md transition-colors",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-2 pl-1 pr-1">
        <Badge variant="secondary" size="xs">
          {count}
        </Badge>
        <span className="text-xs font-semibold text-foreground select-none">
          {label ? label(count) : `${count} selected`}
        </span>
      </div>

      <Separator orientation="vertical" className="h-4" />

      <div className="flex items-center gap-1.5">{children}</div>

      <Separator orientation="vertical" className="h-4" />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onClear}
        className="h-7 text-xs text-muted-foreground hover:text-foreground cursor-pointer px-2 gap-1 rounded-full"
      >
        <X className="size-3" aria-hidden="true" />
        {clearLabel}
      </Button>
    </div>
  )
}
