import React from "react";
import { Users, Building2 } from "lucide-react";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import type { UserTableEmptyProps } from "./types";

export function UserTableEmpty({
  isExternal,
  onResetFilters,
}: UserTableEmptyProps) {
  return (
    <div className="py-12 px-4">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            {isExternal ? (
              <Building2 className="size-4" aria-hidden="true" />
            ) : (
              <Users className="size-4" aria-hidden="true" />
            )}
          </EmptyMedia>
          <EmptyTitle className="text-xs font-semibold">
            {isExternal
              ? "No External Partners Found"
              : "No Internal Staff Found"}
          </EmptyTitle>
          <EmptyDescription className="text-xs">
            {isExternal
              ? "No review center partner accounts match your current search and filter criteria."
              : "No internal faculty or staff accounts match your current search and filter criteria."}
          </EmptyDescription>
        </EmptyHeader>
        {onResetFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="cursor-pointer text-xs mt-2"
          >
            Reset filters
          </Button>
        )}
      </Empty>
    </div>
  );
}
