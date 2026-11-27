import { Building2 } from "lucide-react";
import { Badge } from "@/components/reui/badge";

interface ReviewCenterHeaderProps {
  totalCount?: number;
}

export default function ReviewCenterHeader({
  totalCount,
}: ReviewCenterHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <Building2 className="size-5 text-primary" aria-hidden="true" />
          <span>Review Center</span>
          {/* {typeof totalCount === "number" && (
            <Badge variant="secondary" className="font-mono text-xs">
              {totalCount} Partner{totalCount === 1 ? "" : "s"}
            </Badge>
          )} */}
        </h1>
        <p className="text-xs text-muted-foreground">
          Manage affiliated review centers, representative accounts, and partner details.
        </p>
      </div>
    </div>
  );
}
