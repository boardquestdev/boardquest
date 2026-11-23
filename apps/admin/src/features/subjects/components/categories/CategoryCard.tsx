import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  ListTree,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/reui/badge";
import { useConfirm } from "@/components/modal";
import { useDeleteCategory, type Category } from "../../api/useCategories";
import { getCategoryIcon } from "../IconPicker";

interface CategoryCardProps {
  category: Category;
  canManage?: boolean;
  onEdit?: (category: Category) => void;
}

export function CategoryCard({
  category,
  canManage = false,
  onEdit,
}: CategoryCardProps) {
  const navigate = useNavigate();
  const { confirm } = useConfirm();
  const deleteCategoryMutation = useDeleteCategory();

  const targetId = category.id || category._id;
  const icon = getCategoryIcon(category.icon, category.name);

  const handleCardClick = () => {
    if (targetId) {
      navigate(`/subject-management/${targetId}`);
    }
  };

  const handleView = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (targetId) {
      navigate(`/subject-management/${targetId}`);
    }
  };

  const handleTopics = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (targetId) {
      navigate(`/subject-management/${targetId}/topics`);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(category);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!targetId) return;

    const confirmed = await confirm({
      title: "Delete Subject Category",
      description: (
        <>
          Are you sure you want to delete{" "}
          <strong className="text-foreground">{category.name}</strong>? This action
          cannot be undone.
        </>
      ),
      variant: "destructive",
      confirmText: "Delete Subject",
    });

    if (!confirmed) return;

    try {
      await deleteCategoryMutation.mutateAsync(targetId);
    } catch {
      // Handled by toast in mutation
    }
  };

  const questionCount =
    typeof category.questionCount === "number"
      ? category.questionCount
      : Array.isArray(category.questions)
      ? category.questions.length
      : 0;

  const modulesCount =
    typeof category.modulesCount === "number"
      ? category.modulesCount
      : Array.isArray(category.modules)
      ? category.modules.length
      : 0;


  return (
    <div
      onClick={handleCardClick}
      className="bg-card border border-border hover:border-primary/40 rounded-md p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-colors duration-200 flex flex-col justify-between group font-sans cursor-pointer gap-4 text-left"
    >
      {/* Top Header Section (Circular Avatar + Title) */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="size-11 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold shrink-0">
          {React.createElement(icon, {
            className: "size-5 stroke-[2.2]",
            "aria-hidden": "true",
          })}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3
              className="text-xs font-bold text-foreground tracking-tight truncate group-hover:text-primary transition-colors"
              title={category.name}
            >
              {category.name}
            </h3>
            {category.weightPercent ? (
              <Badge
                variant="outline"
                className="text-[9px] px-1.5 py-0 font-bold tabular-nums"
                title={`${category.weightPercent}% PRC Board Licensure Weight`}
              >
                {category.weightPercent}% Weight
              </Badge>
            ) : null}
          </div>
        </div>
      </div>

      {/* Middle Metrics Row (3-Column Layout) */}
      <div className="grid grid-cols-3 gap-2 py-1">
        <div className="space-y-0.5 min-w-0">
          <div className="text-base sm:text-lg font-bold text-foreground font-mono tabular-nums leading-tight">
            {questionCount.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground font-medium truncate">
            Questions
          </p>
        </div>

        <div className="space-y-0.5 min-w-0">
          <div className="text-base sm:text-lg font-bold text-foreground font-mono tabular-nums leading-tight">
            {modulesCount.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground font-medium truncate">
            Modules
          </p>
        </div>

        <div className="space-y-0.5 min-w-0">
          <div className="text-base sm:text-lg font-bold text-foreground font-mono tabular-nums leading-tight truncate">
            {category.topicsCount ? category.topicsCount.toLocaleString() : "Active"}
          </div>
          <p className="text-xs text-muted-foreground font-medium truncate">
            {category.topicsCount ? "Topics" : "Status"}
          </p>
        </div>
      </div>

      {/* Action Buttons Row */}
      <div
        className="flex items-center justify-end gap-1 pt-1"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={handleView}
          className="size-7 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer border border-border/60"
          aria-label="View Details"
        >
          <Eye className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={handleTopics}
          className="size-7 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer border border-border/60"
          aria-label="Manage Topics"
        >
          <ListTree className="size-3.5" aria-hidden="true" />
        </Button>

        {canManage && (
          <>
            {onEdit && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={handleEdit}
                className="size-7 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer border border-border/60"
                aria-label="Edit Subject"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={handleDelete}
              disabled={deleteCategoryMutation.isPending}
              className="size-7 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer border border-border/60"
              aria-label="Delete Subject"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export { CategoryCard as SubjectCard };
export default CategoryCard;
