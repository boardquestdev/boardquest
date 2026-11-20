import { Trophy } from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";

interface LeaderboardEmptyStateProps {
  searchTerm?: string;
  onResetSearch?: () => void;
}

export default function LeaderboardEmptyState({
  searchTerm,
  onResetSearch,
}: LeaderboardEmptyStateProps) {
  return (
    <div className="py-12 px-4">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Trophy className="size-4" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-xs font-semibold">
            {searchTerm ? "No Matching Candidates Found" : "No Candidate Rankings Available"}
          </EmptyTitle>
          <EmptyDescription className="text-xs">
            {searchTerm
              ? `No student matching "${searchTerm}" was found. Try resetting your search query.`
              : "Enrolled student candidates will automatically appear on the live leaderboard as they complete evaluation quests."}
          </EmptyDescription>
        </EmptyHeader>
        {searchTerm && onResetSearch && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetSearch}
            className="cursor-pointer text-xs mt-2"
          >
            Reset search
          </Button>
        )}
      </Empty>
    </div>
  );
}
