import AdminPageLayout from "@/components/common/AdminPageLayout";
import CategoryFilters from "@/features/categories/components/CategoryFilters";
import CategoryForm from "@/features/categories/components/CategoryForm";
import CategoryTable from "@/features/categories/components/CategoryTable";
import { useCategoriesPage } from "@/features/categories/hooks/useCategoriesPage";

export default function CategoriesPage() {
  const categoryPage = useCategoriesPage();

  return (
    <AdminPageLayout
      errorMessage={categoryPage.errorMessage}
      successMessage={categoryPage.successMessage}
      detailsTitle={categoryPage.formState.id === null ? "Nowa kategoria" : "Edycja kategorii"}
      listTitle="Kategorie"
      filters={
        <CategoryFilters
          searchText={categoryPage.searchText}
          isCreateDisabled={categoryPage.isSaving}
          onCreate={categoryPage.handleCreate}
          onSearchTextChange={categoryPage.setSearchText}
          startsWith={categoryPage.startsWith}
          onStartsWithChange={categoryPage.setStartsWith}
          nameLength={categoryPage.nameLength}
          onNameLengthChange={categoryPage.setNameLength}
          letters={categoryPage.availableLetters}
          onRefresh={() => void categoryPage.loadCategories()}
        />
      }
      list={
        <CategoryTable
          categories={categoryPage.filteredCategories}
          isLoading={categoryPage.isLoading}
          onSelectCategory={categoryPage.onSelectCategory}
          onSortChange={categoryPage.handleSortChange}
          resetToFirstPageKey={categoryPage.tableResetToFirstPageKey}
          selectedCategoryId={categoryPage.selectedCategoryId}
          sortDirection={categoryPage.sortDirection}
          sortKey={categoryPage.sortKey}
        />
      }
      details={
        <CategoryForm
          formState={categoryPage.formState}
          isCreating={categoryPage.isCreating}
          isSaving={categoryPage.isSaving}
          onCancel={categoryPage.handleCancel}
          onDelete={() => void categoryPage.handleDelete()}
          onSave={() => void categoryPage.handleSave()}
          onUpdateField={categoryPage.updateField}
          validationErrors={categoryPage.validationErrors}
        />
      }
    />
  );
}
