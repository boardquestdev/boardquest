import { Gamepad2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface GameManagementHeaderProps {
  embedded?: boolean;
}

export default function GameManagementHeader({
  embedded = false,
}: GameManagementHeaderProps = {}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur-md pb-3 pt-3.5 border-b border-border z-10 font-sans shrink-0",
        embedded
          ? "-mt-2 -mx-0 px-0"
          : "-mt-4 -mx-4 md:-mt-6 md:-mx-6 px-4 md:px-6"
      )}
    >
      <div>
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <Gamepad2 className="text-primary size-5" />
          Game Management
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Configure study game badges, aspirant rank tiers, and scoring thresholds.
        </p>
      </div>
    </div>
  );
}
