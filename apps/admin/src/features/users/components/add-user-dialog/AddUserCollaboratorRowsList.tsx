import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddUserCollaboratorRow } from "./AddUserCollaboratorRow";
import type { AddUserCollaboratorRowsListProps } from "./types";

export function AddUserCollaboratorRowsList({
  rows,
  isSuperAdmin,
  isDeanOrSuperAdmin,
  firstSelectTriggerRef,
  onEmailChange,
  onRoleChange,
  onRemoveRow,
  onAddMember,
}: AddUserCollaboratorRowsListProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <div className="flex-[1.35]">Email Address *</div>
        <div className="flex-1">Role *</div>
        <div className="w-8 shrink-0" aria-hidden="true" />
      </div>

      <div className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <AddUserCollaboratorRow
            key={row.id}
            row={row}
            index={index}
            isSuperAdmin={isSuperAdmin}
            isDeanOrSuperAdmin={isDeanOrSuperAdmin}
            firstSelectTriggerRef={firstSelectTriggerRef}
            onEmailChange={onEmailChange}
            onRoleChange={onRoleChange}
            onRemoveRow={onRemoveRow}
          />
        ))}
      </div>

      <div className="flex justify-start">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAddMember}
          className="cursor-pointer border-dashed"
        >
          <Plus aria-hidden="true" />
          <span>Add new member</span>
        </Button>
      </div>
    </div>
  );
}
