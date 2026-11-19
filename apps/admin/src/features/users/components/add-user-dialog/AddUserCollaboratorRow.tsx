import React from "react";
import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { AddUserCollaboratorRowProps } from "./types";

export function AddUserCollaboratorRow({
  row,
  index,
  isSuperAdmin,
  isDeanOrSuperAdmin,
  firstSelectTriggerRef,
  onEmailChange,
  onRoleChange,
  onRemoveRow,
}: AddUserCollaboratorRowProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Email Input (flex-[1.35]) */}
      <Input
        type="email"
        value={row.email}
        onChange={(e) => onEmailChange(row.id, e.target.value)}
        placeholder="Enter user email"
        className="flex-[1.35] rounded-md bg-background border border-input px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
      />

      {/* Role Select (flex-1) with Internal & External Sections */}
      <div className="flex-1">
        <Select
          value={row.role}
          onValueChange={(val) => onRoleChange(row.id, val)}
        >
          <SelectTrigger
            ref={index === 0 ? firstSelectTriggerRef : undefined}
            className="w-full rounded-md bg-background border border-input px-3.5 text-sm text-foreground focus:border-ring focus:ring-2 focus:ring-ring/40 data-[state=open]:border-ring data-[state=open]:ring-2 data-[state=open]:ring-ring/40 cursor-pointer"
          >
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent
            className="bg-popover border border-border text-popover-foreground shadow-2xl"
            align="end"
            position="popper"
          >
            {/* Section 1: Internal Account */}
            <SelectGroup>
              <SelectLabel className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider px-2 py-1">
                Internal Account
              </SelectLabel>
              <SelectItem
                value="TEACHER"
                className="cursor-pointer text-sm focus:bg-accent focus:text-accent-foreground"
              >
                Teacher
              </SelectItem>
              {isDeanOrSuperAdmin && (
                <SelectItem
                  value="TEAMLEAD"
                  className="cursor-pointer text-sm focus:bg-accent focus:text-accent-foreground"
                >
                  Team Lead
                </SelectItem>
              )}
              {isSuperAdmin && (
                <SelectItem
                  value="DEAN"
                  className="cursor-pointer text-sm focus:bg-accent focus:text-accent-foreground"
                >
                  Dean
                </SelectItem>
              )}
              {isSuperAdmin && (
                <SelectItem
                  value="SUPERADMIN"
                  className="cursor-pointer text-sm focus:bg-accent focus:text-accent-foreground"
                >
                  Super Admin
                </SelectItem>
              )}
            </SelectGroup>

            {/* Section 2: External Account */}
            {isDeanOrSuperAdmin && (
              <>
                <SelectSeparator className="bg-border" />
                <SelectGroup>
                  <SelectLabel className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider px-2 py-1">
                    External Account
                  </SelectLabel>
                  <SelectItem
                    value="REVIEWCENTER"
                    className="cursor-pointer text-sm focus:bg-accent focus:text-accent-foreground"
                  >
                    Review Center Partner
                  </SelectItem>
                </SelectGroup>
              </>
            )}
          </SelectContent>
        </Select>
      </div>

      {/* Delete Trigger (Trash2, 17px, Button variant="ghost" size="icon") */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => onRemoveRow(row.id)}
        aria-label={`Remove collaborator row ${index + 1}`}
        className="hover:bg-transparent text-muted-foreground hover:text-destructive shrink-0 cursor-pointer transition-colors"
      >
        <Trash2 className="size-[17px]" />
      </Button>
    </div>
  );
}
