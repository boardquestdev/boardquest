import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryCard } from "./CategoryCard";
import type { Category } from "../../api/useCategories";

interface CategoryCardGridProps {
  categories: Category[];
  isLoading?: boolean;
  canManage?: boolean;
  onEdit?: (category: Category) => void;
}

export function CategoryCardGrid({
  categories,
  isLoading = false,
  canManage = false,
  onEdit,
}: CategoryCardGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-card border border-border rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
          >
            {/* Header skeleton */}
            <div className="flex items-center gap-3">
              <Skeleton className="size-11 rounded-full" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>

            {/* Metrics row skeleton */}
            <div className="grid grid-cols-3 gap-2 py-1">
              <div className="space-y-1">
                <Skeleton className="h-5 w-12" />
                <Skeleton className="h-3 w-14" />
              </div>
              <div className="space-y-1">
                <Skeleton className="h-5 w-12" />
                <Skeleton className="h-3 w-14" />
              </div>
              <div className="space-y-1">
                <Skeleton className="h-5 w-12" />
                <Skeleton className="h-3 w-14" />
              </div>
            </div>

            {/* Action icons skeleton */}
            <div className="flex items-center justify-end gap-1 pt-1">
              <Skeleton className="size-7 rounded-full" />
              <Skeleton className="size-7 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {categories.map((cat) => (
        <CategoryCard
          key={cat.id || cat._id}
          category={cat}
          canManage={canManage}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}

export { CategoryCardGrid as SubjectCardGrid };
export default CategoryCardGrid;
