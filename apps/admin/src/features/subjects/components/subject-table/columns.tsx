import React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Layers, FileQuestion, Clock } from "lucide-react";
import type { Category } from "../../api/useCategories";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/reui/badge";
import { DataGridColumnHeader } from "@/components/reui/data-grid/data-grid-column-header";
import { getCategoryIcon } from "../IconPicker";
import { SubjectTableActionsDropdown } from "./SubjectTableActionsDropdown";

export const formatSubjectDate = (dateStr?: string) => {
  if (!dateStr) return "Never";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "Never";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export interface GetSubjectTableColumnsOptions {
  canManage?: boolean;
  onSelectAll?: (selected: boolean) => void;
  onSelectSubject?: (subjectId: string, selected: boolean) => void;
  onEdit?: (subject: Category) => void;
  onDelete?: (subject: Category) => void;
  onViewDetails?: (subject: Category) => void;
  onViewTopics?: (subject: Category) => void;
}

export function getSubjectTableColumns({
  canManage = false,
  onSelectAll,
  onSelectSubject,
  onEdit,
  onDelete,
  onViewDetails,
  onViewTopics,
}: GetSubjectTableColumnsOptions): ColumnDef<Category>[] {
  return [
    {
      id: "select",
      enableSorting: false,
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(val) => {
            const checked = Boolean(val);
            table.toggleAllPageRowsSelected(checked);
            onSelectAll?.(checked);
          }}
          aria-label="Select all subjects on current page"
          className="cursor-pointer"
        />
      ),
      cell: ({ row }) => {
        const canSelect = row.getCanSelect();
        const targetId = row.original.id || row.original._id || "";
        return canSelect ? (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(val) => {
              const checked = Boolean(val);
              row.toggleSelected(checked);
              onSelectSubject?.(targetId, checked);
            }}
            aria-label={`Select ${row.original.name}`}
            className="cursor-pointer"
          />
        ) : (
          <span className="size-4 block" aria-hidden="true" />
        );
      },
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Subject" />
      ),
      cell: ({ row }) => {
        const subject = row.original;
        const targetId = subject.id || subject._id || "";
        const IconComponent = getCategoryIcon(subject.icon, subject.name);

        return (
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-8 rounded-md bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold text-xs shrink-0">
              <IconComponent className="size-4 stroke-[2.2]" aria-hidden="true" />
            </div>
            <button
              type="button"
              onClick={() => onViewDetails?.(subject)}
              className="text-left text-xs font-semibold text-foreground hover:text-primary transition-colors truncate max-w-[280px] cursor-pointer"
            >
              {subject.name}
            </button>
          </div>
        );
      },
    },
    {
      accessorKey: "modulesCount",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Modules" />
      ),
      cell: ({ row }) => {
        const count =
          typeof row.original.modulesCount === "number"
            ? row.original.modulesCount
            : Array.isArray(row.original.modules)
              ? row.original.modules.length
              : 0;

        return (
          <Badge
            variant={count > 0 ? "secondary" : "outline"}
            className="inline-flex items-center gap-1 font-medium text-xs tabular-nums"
          >
            <Layers className="size-3 text-muted-foreground shrink-0" aria-hidden="true" />
            <span>
              {count} {count === 1 ? "module" : "modules"}
            </span>
          </Badge>
        );
      },
    },
    {
      accessorKey: "questionCount",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Question Bank" />
      ),
      cell: ({ row }) => {
        const count =
          typeof row.original.questionCount === "number"
            ? row.original.questionCount
            : Array.isArray(row.original.questions)
              ? row.original.questions.length
              : 0;

        return (
          <Badge
            variant={count > 0 ? "outline" : "muted"}
            className="inline-flex items-center gap-1 font-medium text-xs tabular-nums"
          >
            <FileQuestion className="size-3 text-muted-foreground shrink-0" aria-hidden="true" />
            <span>
              {count} {count === 1 ? "question" : "questions"}
            </span>
          </Badge>
        );
      },
    },
    {
      accessorKey: "weightPercent",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Board Weight" />
      ),
      cell: ({ row }) => {
        const weight = row.original.weightPercent ?? 0;
        return (
          <Badge
            variant={weight > 0 ? "outline" : "muted"}
            className="inline-flex items-center gap-1 font-semibold text-xs tabular-nums"
          >
            {weight > 0 ? `${weight}%` : "0% (Elective)"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "updatedAt",
      header: ({ column }) => (
        <DataGridColumnHeader column={column} title="Last Updated" />
      ),
      cell: ({ row }) => (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-normal">
          <Clock className="size-3.5 text-muted-foreground/70 shrink-0" aria-hidden="true" />
          {formatSubjectDate(row.original.updatedAt || row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      enableSorting: false,
      header: () => (
        <div className="text-right text-xs font-semibold text-muted-foreground">
          Actions
        </div>
      ),
      cell: ({ row }) => (
        <SubjectTableActionsDropdown
          subject={row.original}
          canManage={canManage}
          onEdit={onEdit}
          onDelete={onDelete}
          onViewDetails={onViewDetails}
          onViewTopics={onViewTopics}
        />
      ),
    },
  ];
}
