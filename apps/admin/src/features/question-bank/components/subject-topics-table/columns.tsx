import React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/reui/badge";
import { Bookmark, HelpCircle } from "lucide-react";
import type { Topic } from "@/features/question-bank";
import { SubjectTopicsActionsDropdown } from "./SubjectTopicsActionsDropdown";

export interface GetSubjectTopicsColumnsOptions {
  categoryName?: string;
  canManage?: boolean;
  onViewQuestions?: (topic: Topic) => void;
  onEditTopic?: (topic: Topic) => void;
  onDeleteTopic?: (topic: Topic) => void;
}

export function getSubjectTopicsColumns({
  categoryName = "Subject",
  canManage = false,
  onViewQuestions,
  onEditTopic,
  onDeleteTopic,
}: GetSubjectTopicsColumnsOptions): ColumnDef<Topic>[] {
  const formatDate = (dateString?: string) => {
    if (!dateString) return "—";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "—";
    }
  };

  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
              ? "indeterminate"
              : false
          }
          onCheckedChange={(value) =>
            table.toggleAllPageRowsSelected(!!value)
          }
          aria-label="Select all topics"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label={`Select topic ${row.original.name}`}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: "Topic Name",
      cell: ({ row }) => {
        const topic = row.original;
        return (
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-8 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <Bookmark className="size-4 stroke-[2.2]" aria-hidden="true" />
            </div>
            <button
              type="button"
              onClick={() => onViewQuestions?.(topic)}
              className="text-left text-xs font-semibold text-foreground hover:text-primary transition-colors truncate max-w-[280px] cursor-pointer"
              title={topic.name}
            >
              {topic.name}
            </button>
          </div>
        );
      },
    },
    {
      id: "subject",
      header: "Subject",
      cell: () => (
        <span className="text-xs text-muted-foreground truncate max-w-[180px] block">
          {categoryName}
        </span>
      ),
    },
    {
      accessorKey: "questionCount",
      header: "Questions",
      cell: ({ row }) => {
        const count = row.original.questionCount || 0;
        return (
          <Badge
            variant={count > 0 ? "secondary" : "outline"}
            size="xs"
            className="inline-flex items-center gap-1 font-medium text-xs tabular-nums"
          >
            <HelpCircle className="size-3 text-muted-foreground shrink-0" aria-hidden="true" />
            <span>{count} {count === 1 ? "question" : "questions"}</span>
          </Badge>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const topic = row.original;
        return (
          <SubjectTopicsActionsDropdown
            topic={topic}
            canManage={canManage}
            onViewQuestions={() => onViewQuestions?.(topic)}
            onEdit={() => onEditTopic?.(topic)}
            onDelete={() => onDeleteTopic?.(topic)}
          />
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
  ];
}
