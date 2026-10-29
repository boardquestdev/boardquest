import { Search, X, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import type { RoleType } from "@/features/users/types/types";
import { getManagedRolesForFilter } from "@/features/users/utils/userUtils";

interface UserSearchFiltersBarProps {
  currentUserRole?: RoleType | string;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedRole: string;
  onRoleChange: (val: string) => void;
  selectedStatus: string;
  onStatusChange: (val: string) => void;
  onResetFilters: () => void;
  showRoleFilter?: boolean;
  isExternalTab?: boolean;
}

export default function UserSearchFiltersBar({
  currentUserRole,
  searchTerm,
  onSearchChange,
  selectedRole,
  onRoleChange,
  selectedStatus,
  onStatusChange,
  onResetFilters,
  showRoleFilter: propShowRoleFilter,
  isExternalTab = false,
}: UserSearchFiltersBarProps) {
  const roleFilterOptions = getManagedRolesForFilter(currentUserRole);
  const showRoleFilter =
    propShowRoleFilter !== undefined
      ? propShowRoleFilter
      : !isExternalTab && roleFilterOptions.length > 0;

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    (showRoleFilter && selectedRole !== "ALL") ||
    selectedStatus !== "ALL";

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 bg-card border border-border p-2.5 px-3 rounded-xl shadow-2xs w-full">
      {/* Search Input */}
      <InputGroup className="flex-1 min-w-[200px] max-w-full sm:max-w-md h-8.5 rounded-lg bg-muted/30 border-border">
        <InputGroupAddon align="inline-start">
          <Search className="size-3.5 text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          type="text"
          placeholder={
            isExternalTab
              ? "Search by name, email, employee ID, company..."
              : "Search by name, email, employee ID..."
          }
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="text-xs"
        />
        {searchTerm && (
          <InputGroupAddon align="inline-end">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onSearchChange("")}
              className="size-6 text-muted-foreground hover:text-foreground cursor-pointer p-0"
            >
              <X size={13} />
            </Button>
          </InputGroupAddon>
        )}
      </InputGroup>

      {/* Reset Filters */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onResetFilters}
          className="h-8.5 text-[11px] font-semibold text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg gap-1 cursor-pointer px-2.5 shrink-0"
        >
          <RotateCcw size={12} />
          Reset Filters
        </Button>
      )}
    </div>
  );
}
