import React from "react";
import { MoreHorizontal, HelpCircle, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SubjectTopicsActionsDropdownProps } from "./types";

export function SubjectTopicsActionsDropdown({
  topic,
  onViewQuestions,
  onEdit,
  onDelete,
  canManage = false,
}: SubjectTopicsActionsDropdownProps) {
  return (
    <div className="flex items-center justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label={`Actions for ${topic.name}`}
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem
            onClick={onViewQuestions}
            className="cursor-pointer gap-2"
          >
            <HelpCircle className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>View questions</span>
          </DropdownMenuItem>

          {canManage && (
            <>
              {onEdit && (
                <DropdownMenuItem
                  onClick={onEdit}
                  className="cursor-pointer gap-2"
                >
                  <Pencil className="size-4 text-muted-foreground" aria-hidden="true" />
                  <span>Rename topic</span>
                </DropdownMenuItem>
              )}
              {onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={onDelete}
                    className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    <span>Delete topic</span>
                  </DropdownMenuItem>
                </>
              )}
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default SubjectTopicsActionsDropdown;
