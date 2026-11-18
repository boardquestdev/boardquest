import React from "react";
import { SubjectTable } from "../subject-table";
import type { Category } from "../../api/useCategories";

export interface CategoryTableProps {
  categories: Category[];
  isLoading?: boolean;
  canManage?: boolean;
  onEdit?: (category: Category) => void;
  pagination?: React.ReactNode;
}

export function CategoryTable({
  categories,
  isLoading = false,
  canManage = false,
  onEdit,
  pagination,
}: CategoryTableProps) {
  return (
    <SubjectTable
      subjects={categories}
      isLoading={isLoading}
      canManage={canManage}
      onEdit={onEdit}
      pagination={pagination}
    />
  );
}

export default CategoryTable;
