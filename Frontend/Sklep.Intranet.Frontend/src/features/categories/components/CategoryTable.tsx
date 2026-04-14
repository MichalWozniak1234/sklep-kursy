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
  selectedCategoryId: number | null;
  sortDirection: CategorySortDirection;
  sortKey: CategorySortKey;
}

const sortableColumns: { key: CategorySortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "name", label: "Nazwa" },
];

export default function CategoryTable({
  categories,
  isLoading,
  onSelectCategory,
  onSortChange,
  selectedCategoryId,
  sortDirection,
  sortKey,
}: CategoryTableProps) {
  if (isLoading) {
    return <div className="empty-box">Ladowanie...</div>;
  }

  return (
    <table className="admin-table">
      <thead>
        <tr>
          {sortableColumns.map((column) => (
            <th key={column.key}>
              <button className="sort-button" onClick={() => onSortChange(column.key)}>
                {column.label}
                {sortKey === column.key
                  ? ` ${sortDirection === "asc" ? "^" : "v"}`
                  : ""}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {categories.map((category) => (
          <tr
            key={category.id}
            className={selectedCategoryId === category.id ? "selected-row" : ""}
            onClick={() => onSelectCategory(category)}
          >
            <td>{category.id}</td>
            <td>{category.name}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
