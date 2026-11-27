import { Users, UserPlus, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UserHeaderProps {
  canAddUser: boolean;
  activeTab?: "internal" | "external";
  onAddUserClick?: () => void;
}

export default function UserHeader({
  canAddUser,
  activeTab = "internal",
  onAddUserClick,
}: UserHeaderProps) {
  const isExternal = activeTab === "external";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <Users className="size-5 text-primary" aria-hidden="true" />
          User Management
        </h1>
        <p className="text-xs text-muted-foreground">
          {isExternal
            ? "Manage external partner accounts and review center representatives."
            : "Manage academic staff, course leads, and administrator accounts."}
        </p>
      </div>

      {canAddUser && (
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <Button
            type="button"
            size="sm"
            onClick={onAddUserClick}
            className="cursor-pointer font-medium gap-1.5"
          >
            {isExternal ? (
              <Building2 aria-hidden="true" />
            ) : (
              <UserPlus aria-hidden="true" />
            )}
            <span>{isExternal ? "Add External User" : "Add User"}</span>
          </Button>
        </div>
      )}
    </div>
  );
}

export const FacultyHeader = UserHeader;
