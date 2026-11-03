import { Search, X, RotateCcw } from "lucide-react";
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
    <div className="flex flex-wrap items-center justify-between gap-2.5 bg-card border border-border p-2.5 px-3.5 rounded-xl shadow-xs w-full">
      {/* Search Input */}
      <InputGroup className="flex-1 min-w-[220px] max-w-full sm:max-w-md h-9 rounded-lg bg-muted/40 border-border focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20">
        <InputGroupAddon align="inline-start">
          <Search className="size-4 text-muted-foreground" />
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
              className="size-6 text-muted-foreground hover:text-foreground cursor-pointer p-0 rounded-md"
            >
              <X className="size-3.5" />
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
          className="h-9 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg gap-1.5 cursor-pointer px-3 shrink-0"
        >
          <RotateCcw className="size-3.5" />
          Reset filters
        </Button>
      )}
    </div>
  );
}
