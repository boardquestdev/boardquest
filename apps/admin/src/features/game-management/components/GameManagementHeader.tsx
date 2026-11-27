import { Gamepad2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GameManagementHeaderProps {
  activeTab: "badges" | "ranks";
  onAddClick?: () => void;
}

export default function GameManagementHeader({
  activeTab,
  onAddClick,
}: GameManagementHeaderProps) {
  const isRanks = activeTab === "ranks";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <Gamepad2 className="size-5 text-primary" aria-hidden="true" />
          Game Management
        </h1>
        <p className="text-xs text-muted-foreground">
          {isRanks
            ? "Configure aspirant rank tiers, level brackets, XP thresholds, and progression perks."
            : "Configure study game badges, unlock rules, and XP achievement rewards."}
        </p>
      </div>

      {onAddClick && (
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <Button
            type="button"
            size="sm"
            onClick={onAddClick}
            className="cursor-pointer font-medium gap-1.5"
          >
            <Plus aria-hidden="true" />
            <span>{isRanks ? "Create Rank Tier" : "Add Badge"}</span>
          </Button>
        </div>
      )}
    </div>
  );
}
