import React from "react";
import { MoreHorizontal, Eye, ListTree, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SubjectTableActionsDropdownProps } from "./types";

export function SubjectTableActionsDropdown({
  subject,
  canManage = false,
  onEdit,
  onDelete,
  onViewDetails,
  onViewTopics,
}: SubjectTableActionsDropdownProps) {
  return (
    <div className="flex items-center justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label={`Actions for ${subject.name}`}
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem
            onClick={() => onViewDetails?.(subject)}
            className="cursor-pointer gap-2 text-xs"
          >
            <Eye className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>View details</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => onViewTopics?.(subject)}
            className="cursor-pointer gap-2 text-xs"
          >
            <ListTree className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>Manage topics</span>
          </DropdownMenuItem>

          {canManage && (
            <>
              <DropdownMenuSeparator />
              {onEdit && (
                <DropdownMenuItem
                  onClick={() => onEdit(subject)}
                  className="cursor-pointer gap-2 text-xs"
                >
                  <Pencil className="size-4 text-muted-foreground" aria-hidden="true" />
                  <span>Edit subject</span>
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(subject)}
                  className="cursor-pointer gap-2 text-xs text-destructive focus:text-destructive"
                >
                  <Trash2 className="size-4 text-destructive" aria-hidden="true" />
                  <span>Delete subject</span>
                </DropdownMenuItem>
              )}
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default SubjectTableActionsDropdown;
