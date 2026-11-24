import { Link } from "react-router-dom";
import { MoreHorizontal, GraduationCap, Eye, Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ReviewCenterStudentsTableActionsDropdownProps } from "./studentsTabTypes";

export function ReviewCenterStudentsTableActionsDropdown({
  candidate,
  onSelectCandidateForScores,
}: ReviewCenterStudentsTableActionsDropdownProps) {
  return (
    <div className="flex items-center justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label={`Actions for ${candidate.name}`}
          >
            <MoreHorizontal className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 text-xs">
          <DropdownMenuItem
            onClick={() => onSelectCandidateForScores(candidate)}
            className="cursor-pointer gap-2 text-xs"
          >
            <GraduationCap className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>Scores & transcript</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {candidate.studentId ? (
            <DropdownMenuItem asChild className="cursor-pointer gap-2 text-xs">
              <Link to={`/student-management/${candidate.studentId}`}>
                <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span>View game profile</span>
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              disabled
              className="gap-2 text-xs text-muted-foreground/60 cursor-not-allowed"
            >
              <Gamepad2 className="size-3.5" aria-hidden="true" />
              <span>Not registered in game</span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default ReviewCenterStudentsTableActionsDropdown;
