import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { Category } from "@/features/categories/types/category";
import type {
  CategorySortDirection,
  CategorySortKey,
} from "@/features/categories/types/categoryForm";

interface CategoryTableProps {
  categories: Category[];
  isLoading: boolean;
  onSelectCategory: (category: Category) => void;
  onSortChange: (sortKey: CategorySortKey) => void;
  resetToFirstPageKey: number;
  selectedCategoryId: number | null;
  sortDirection: CategorySortDirection;
  sortKey: CategorySortKey;
}

const sortableColumns = [
  sortableColumn<Category, CategorySortKey>("id", "Id", (category) => category.id),
  sortableColumn<Category, CategorySortKey>("name", "Nazwa", (category) => category.name),
];

export default function CategoryTable({
  categories,
  isLoading,
  onSelectCategory,
  onSortChange,
  resetToFirstPageKey,
  selectedCategoryId,
  sortDirection,
  sortKey,
}: CategoryTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(category) => category.id}
      isLoading={isLoading}
      items={categories}
      onSelectRow={onSelectCategory}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedCategoryId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
