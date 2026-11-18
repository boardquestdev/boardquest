import * as React from "react";
import { type Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface DataGridColumnHeaderProps<TData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
  icon?: React.ReactNode;
}

export function DataGridColumnHeader<TData, TValue>({
  column,
  title,
  icon,
  className,
}: DataGridColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort()) {
    return (
      <div
        className={cn(
          "flex items-center gap-1.5 text-xs font-semibold text-muted-foreground",
          className
        )}
      >
        {icon}
        <span>{title}</span>
      </div>
    );
  }

  const isSorted = column.getIsSorted();

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-2 h-7 text-xs font-semibold text-muted-foreground hover:text-foreground data-[state=open]:bg-accent cursor-pointer gap-1.5 px-2 rounded-md"
            aria-label={`Sort by ${title}`}
          >
            {icon}
            <span>{title}</span>
            {isSorted === "desc" ? (
              <ArrowDown className="size-3.5 text-foreground" aria-hidden="true" />
            ) : isSorted === "asc" ? (
              <ArrowUp className="size-3.5 text-foreground" aria-hidden="true" />
            ) : (
              <ChevronsUpDown
                className="size-3 text-muted-foreground/60"
                aria-hidden="true"
              />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-36">
          <DropdownMenuItem
            onClick={() => column.toggleSorting(false)}
            className="cursor-pointer gap-2 text-xs"
          >
            <ArrowUp className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Ascending
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => column.toggleSorting(true)}
            className="cursor-pointer gap-2 text-xs"
          >
            <ArrowDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Descending
          </DropdownMenuItem>
          {isSorted && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => column.clearSorting()}
                className="cursor-pointer gap-2 text-xs text-muted-foreground"
              >
                <ChevronsUpDown className="size-3.5" aria-hidden="true" />
                Clear sort
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
