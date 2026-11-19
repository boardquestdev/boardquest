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
    <>
      {/* Collaborator Rows Container */}
      <div className="mt-6 flex flex-col gap-3 max-h-[50vh] overflow-y-auto pr-1">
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

      {/* "+ Add new member" Action Button (pr-[44px] to align with Select column) */}
      <div className="mt-3.5 flex justify-end pr-[44px]">
        <Button
          type="button"
          variant="outline"
          onClick={onAddMember}
          className="rounded-md bg-secondary hover:bg-secondary/80 border border-border text-sm font-medium text-secondary-foreground gap-2 cursor-pointer transition-colors"
        >
          <Plus className="size-[16px]" />
          <span>Add new member</span>
        </Button>
      </div>
    </>
  );
}
