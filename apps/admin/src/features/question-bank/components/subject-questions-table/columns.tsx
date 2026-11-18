import React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/reui/badge";
import { Tag, Image as ImageIcon, Sparkles } from "lucide-react";
import type { Question } from "@/types/question";
import { SubjectQuestionsActionsDropdown } from "./SubjectQuestionsActionsDropdown";

export interface GetSubjectQuestionsColumnsOptions {
  currentUserId?: string;
  currentUserRole?: string;
  onViewQuestion?: (id: string) => void;
  onEditQuestion?: (id: string) => void;
  onDeleteQuestion?: (id: string) => void;
  onParaphraseQuestion?: (question: Question) => void;
}

export function getSubjectQuestionsColumns({
  currentUserId,
  currentUserRole,
  onViewQuestion,
  onEditQuestion,
  onDeleteQuestion,
  onParaphraseQuestion,
}: GetSubjectQuestionsColumnsOptions): ColumnDef<Question>[] {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) =>
            table.toggleAllPageRowsSelected(!!value)
          }
          aria-label="Select all questions"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label={`Select question ${row.original.id}`}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "question",
      header: "Question Stem",
      cell: ({ row }) => {
        const question = row.original;
        const questionText = (question as any).question || (question as any).text || "Untitled Question";
        const topicName = question.topic;
        const hasPromptImage = Boolean(question.imageUrl);
        const hasChoiceImages = Boolean(
          question.choiceImages?.some((img: string) => img && img.trim())
        );

        return (
          <div className="flex flex-col gap-1.5 min-w-0 max-w-[480px]">
            <button
              type="button"
              onClick={() => onViewQuestion?.(question.id)}
              className="text-left text-xs sm:text-sm font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 cursor-pointer leading-snug"
              title={questionText}
            >
              {questionText}
            </button>
            <div className="flex items-center gap-1.5 flex-wrap">
              {topicName && (
                <Badge
                  variant="outline"
                  size="xs"
                  className="gap-1 font-normal text-muted-foreground border-border bg-muted/30 shrink-0"
                >
                  <Tag className="size-2.5 text-muted-foreground/70" aria-hidden="true" />
                  <span className="truncate max-w-[140px]">{topicName}</span>
                </Badge>
              )}
              {question.isCaseStudy && (
                <Badge
                  variant="warning-light"
                  size="xs"
                  className="font-medium shrink-0"
                >
                  Case Study
                </Badge>
              )}
              {(hasPromptImage || hasChoiceImages) && (
                <Badge
                  variant="outline"
                  size="xs"
                  className="gap-1 font-normal text-muted-foreground border-border shrink-0"
                >
                  <ImageIcon className="size-2.5" aria-hidden="true" />
                  <span>Image</span>
                </Badge>
              )}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.original.type;
        const formatType = (val?: string) => {
          if (!val) return "Standard";
          switch (val.toUpperCase()) {
            case "MCQ":
            case "MULTIPLE_CHOICE":
              return "Multiple Choice";
            case "TRUE_FALSE":
              return "True / False";
            case "SHORT_ANSWER":
              return "Short Answer";
            default:
              return val.replace(/_/g, " ");
          }
        };

        return (
          <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
            {formatType(type)}
          </span>
        );
      },
    },
    {
      accessorKey: "difficulty",
      header: "Difficulty",
      cell: ({ row }) => {
        const difficulty = (row.original.difficulty || "MEDIUM").toUpperCase();
        const variant =
          difficulty === "EASY"
            ? "success-light"
            : difficulty === "HARD"
            ? "destructive-light"
            : "warning-light";

        return (
          <Badge
            variant={variant}
            size="xs"
            className="capitalize font-medium shrink-0"
          >
            {difficulty.toLowerCase()}
          </Badge>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = (row.original.status || "APPROVED").toUpperCase();
        const variant =
          status === "APPROVED"
            ? "success-light"
            : status === "REJECTED"
            ? "destructive-light"
            : "warning-light";

        const label =
          status === "APPROVED"
            ? "Approved"
            : status === "REJECTED"
            ? "Rejected"
            : "Pending Review";

        return (
          <Badge
            variant={variant}
            size="xs"
            className="font-medium shrink-0"
          >
            {label}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const question = row.original;
        return (
          <SubjectQuestionsActionsDropdown
            question={question}
            currentUserId={currentUserId}
            currentUserRole={currentUserRole}
            onView={() => onViewQuestion?.(question.id)}
            onEdit={() => onEditQuestion?.(question.id)}
            onDelete={() => onDeleteQuestion?.(question.id)}
            onParaphrase={() => onParaphraseQuestion?.(question)}
          />
        );
      },
      enableSorting: false,
      enableHiding: false,
    },
  ];
}
