import React from "react";
import { MoreHorizontal, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ReviewCenterRepresentative } from "../types/types";

interface ReviewCenterTableActionsDropdownProps {
  item: ReviewCenterRepresentative;
  onView: (item: ReviewCenterRepresentative) => void;
}

export function ReviewCenterTableActionsDropdown({
  item,
  onView,
}: ReviewCenterTableActionsDropdownProps) {
  return (
    <div
      className="flex items-center justify-end font-sans"
      onClick={(e) => e.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label={`Actions for ${item.companyName || item.name}`}
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40 text-xs font-sans">
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              onView(item);
            }}
            className="cursor-pointer gap-2 text-xs"
          >
            <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>View details</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default ReviewCenterTableActionsDropdown;

