import React from "react";
import { Trash2 } from "lucide-react";
import { Field, FieldLabel } from "@/components/ui/field";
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
    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
      <Field className="sm:flex-[1.35]">
        <FieldLabel className="sm:hidden text-xs">Email Address *</FieldLabel>
        <Input
          type="email"
          value={row.email}
          onChange={(e) => onEmailChange(row.id, e.target.value)}
          placeholder="Enter user email"
          aria-label={`Collaborator ${index + 1} email`}
        />
      </Field>

      <Field className="sm:flex-1">
        <FieldLabel className="sm:hidden text-xs">Role *</FieldLabel>
        <Select
          value={row.role}
          onValueChange={(val) => onRoleChange(row.id, val)}
        >
          <SelectTrigger
            ref={index === 0 ? firstSelectTriggerRef : undefined}
            className="w-full cursor-pointer"
            aria-label={`Collaborator ${index + 1} role`}
          >
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            <SelectGroup>
              <SelectLabel className="text-xs uppercase font-medium tracking-wider">
                Internal Account
              </SelectLabel>
              <SelectItem value="TEACHER" className="cursor-pointer">
                Teacher
              </SelectItem>
              {isDeanOrSuperAdmin && (
                <SelectItem value="TEAMLEAD" className="cursor-pointer">
                  Team Lead
                </SelectItem>
              )}
              {isSuperAdmin && (
                <SelectItem value="DEAN" className="cursor-pointer">
                  Dean
                </SelectItem>
              )}
              {isSuperAdmin && (
                <SelectItem value="SUPERADMIN" className="cursor-pointer">
                  Super Admin
                </SelectItem>
              )}
            </SelectGroup>

            {isDeanOrSuperAdmin && (
              <>
                <SelectSeparator />
                <SelectGroup>
                  <SelectLabel className="text-xs uppercase font-medium tracking-wider">
                    External Account
                  </SelectLabel>
                  <SelectItem value="REVIEWCENTER" className="cursor-pointer">
                    Review Center Partner
                  </SelectItem>
                </SelectGroup>
              </>
            )}
          </SelectContent>
        </Select>
      </Field>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => onRemoveRow(row.id)}
        aria-label={`Remove collaborator row ${index + 1}`}
        title="Remove row"
        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 cursor-pointer self-end sm:self-center"
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  );
}
