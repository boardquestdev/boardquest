import { Search, X, RotateCcw, Power, PowerOff } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RoleType } from "@/features/users/types/types";
import { getManagedRolesForFilter } from "@/features/users/utils/userUtils";
import { cn } from "@/lib/utils";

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
  selectedCount?: number;
  onClearSelection?: () => void;
  onBulkActivate?: () => void;
  onBulkDeactivate?: () => void;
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
  selectedCount = 0,
  onClearSelection,
  onBulkActivate,
  onBulkDeactivate,
}: UserSearchFiltersBarProps) {
  const isSelectionMode = selectedCount > 0;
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
    <div
      role="toolbar"
      aria-label="User directory toolbar"
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 px-3.5 border-b border-foreground/10 min-h-[53px] transition-colors",
        isSelectionMode ? "bg-muted/30" : "bg-card"
      )}
    >
      {isSelectionMode ? (
        /* Dynamic Selection State Toolbar */
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary">
                {selectedCount}
              </Badge>
              <span className="text-xs font-semibold text-foreground select-none">
                {selectedCount} account{selectedCount > 1 ? "s" : ""} selected
              </span>
            </div>

            <div className="hidden sm:block h-4 w-px bg-border mx-0.5" aria-hidden="true" />

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onBulkActivate}
                className="h-8 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 border-emerald-500/30 gap-1.5 cursor-pointer rounded-md"
              >
                <Power className="size-3.5 text-emerald-500" aria-hidden="true" />
                Activate
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onBulkDeactivate}
                className="h-8 text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300 border-amber-500/30 gap-1.5 cursor-pointer rounded-md"
              >
                <PowerOff className="size-3.5 text-amber-500" aria-hidden="true" />
                Deactivate
              </Button>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearSelection}
            className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer rounded-md"
          >
            <X className="size-3.5" aria-hidden="true" />
            Cancel selection
          </Button>
        </div>
      ) : (
        /* Default Search & Filters State Toolbar */
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 w-full">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {/* Search Input */}
            <InputGroup className="flex-1 min-w-[200px] max-w-full sm:max-w-xs h-8 bg-background border-border">
              <InputGroupAddon align="inline-start">
                <Search
                  className="size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              </InputGroupAddon>
              <InputGroupInput
                type="text"
                placeholder={
                  isExternalTab
                    ? "Search by name, email, company..."
                    : "Search by name, email, ID..."
                }
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="text-xs md:text-xs"
              />
              {searchTerm && (
                <InputGroupAddon align="inline-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onSearchChange("")}
                    className="size-5 text-muted-foreground hover:text-foreground cursor-pointer p-0"
                    aria-label="Clear search"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </Button>
                </InputGroupAddon>
              )}
            </InputGroup>

            {/* Role Filter Dropdown */}
            {showRoleFilter && (
              <div className="w-[140px] sm:w-[150px]">
                <Select value={selectedRole} onValueChange={onRoleChange}>
                  <SelectTrigger size="sm" className="w-full text-xs">
                    <SelectValue placeholder="All Roles" />
                  </SelectTrigger>
                  <SelectContent align="end" position="popper">
                    <SelectItem value="ALL" className="text-xs cursor-pointer">
                      All Roles
                    </SelectItem>
                    {roleFilterOptions.map((opt) => (
                      <SelectItem
                        key={opt.value}
                        value={opt.value}
                        className="text-xs cursor-pointer"
                      >
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Account Status Filter Dropdown */}
            <div className="w-[140px] sm:w-[150px]">
              <Select value={selectedStatus} onValueChange={onStatusChange}>
                <SelectTrigger size="sm" className="w-full text-xs">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent align="end" position="popper">
                  <SelectItem value="ALL" className="text-xs cursor-pointer">
                    All Statuses
                  </SelectItem>
                  <SelectItem value="ACTIVE" className="text-xs cursor-pointer">
                    Active Accounts
                  </SelectItem>
                  <SelectItem value="DEACTIVATED" className="text-xs cursor-pointer">
                    Deactivated
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reset Active Filters */}
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onResetFilters}
                className="h-8 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 cursor-pointer px-2.5"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Reset filters
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
