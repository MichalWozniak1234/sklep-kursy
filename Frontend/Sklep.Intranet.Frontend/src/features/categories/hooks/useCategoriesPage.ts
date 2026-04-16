import { useCallback, useEffect, useMemo, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import {
  getCategoriesApiErrorMessage,
  getCategoryValidationError,
  toCategoryFormState,
  toCreateCategoryRequest,
  toUpdateCategoryRequest,
} from "@/features/categories/mappers/categoryMappers";
import type { Category } from "@/features/categories/types/category";
import {
  emptyCategoryFormState,
  initialCategoryFiltersState,
  numericCategorySortKeys,
  type CategoryFormState,
  type CategorySortKey,
  type EditableCategoryField,
} from "@/features/categories/types/categoryForm";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const categorySortComparators: Record<
  CategorySortKey,
  (left: Category, right: Category) => number
> = {
  id: (left, right) => left.id - right.id,
  name: (left, right) => left.name.localeCompare(right.name),
};

export function useCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchText, setSearchText] = useState(
    initialCategoryFiltersState.searchText
  );
  const [startsWith, setStartsWith] = useState(
    initialCategoryFiltersState.startsWith
  );
  const [nameLength, setNameLength] = useState(
    initialCategoryFiltersState.nameLength
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    formState,
    isCreating,
    restoreFormState,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<Category, CategoryFormState, number>({
    emptyFormState: emptyCategoryFormState,
    getId: (category) => category.id,
    toFormState: toCategoryFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);

  const filterCategory = useCallback(
    (category: Category) => {
      const normalizedName = category.name.toLowerCase();
      const matchesText = normalizedName.includes(searchText.toLowerCase());
      const matchesFirstLetter =
        !startsWith || normalizedName.startsWith(startsWith.toLowerCase());
      const matchesLength =
        nameLength === "all" ||
        (nameLength === "short" && category.name.length <= 8) ||
        (nameLength === "long" && category.name.length > 8);

      return matchesText && matchesFirstLetter && matchesLength;
    },
    [nameLength, searchText, startsWith]
  );

  const {
    items: filteredCategories,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<Category, CategorySortKey>({
    compareMap: categorySortComparators,
    filterItem: filterCategory,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: categories,
    numericKeys: numericCategorySortKeys,
  });

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await categoryApi.getAllCategories();
      setCategories(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading categories:", error);
      setErrorMessage("Nie udalo sie pobrac kategorii z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const updateField = useCallback(
    <TField extends EditableCategoryField>(
      field: TField,
      value: CategoryFormState[TField]
    ) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        [field]: value,
      }));
    },
    [setFormState]
  );

  const handleCancel = useCallback(() => {
    restoreFormState(categories);
  }, [categories, restoreFormState]);

  const handleCreate = useCallback(() => {
    resetSelection(true);
  }, [resetSelection]);

  const handleSave = useCallback(async () => {
    const validationError = getCategoryValidationError(formState);
    const isCreating = formState.id === null;
    const createdCategoryName = formState.name.trim();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => categoryApi.createCategory(toCreateCategoryRequest(formState))
          : async () => categoryApi.updateCategory(toUpdateCategoryRequest(formState)),
      errorMessage: "Nie udalo sie zapisac kategorii.",
      getErrorMessage: (error) =>
        getCategoriesApiErrorMessage(error, "Nie udalo sie zapisac kategorii."),
      logLabel: "saving category",
      successMessage: "zapisano pomyslnie",
    });

    if (wasSaved) {
      const loadedCategories = await loadCategories();

      if (isCreating) {
        const createdCategory = loadedCategories.find(
          (category) => category.name.trim().toLowerCase() === createdCategoryName.toLowerCase()
        );

        if (createdCategory) {
          selectEntity(createdCategory);
        }
      }
    }
  }, [executeCrudAction, formState, loadCategories, selectEntity]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac te kategorie?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => categoryApi.deleteCategory(formState.id!),
      errorMessage: "Nie udalo sie usunac kategorii.",
      getErrorMessage: (error) =>
        getCategoriesApiErrorMessage(error, "Nie udalo sie usunac kategorii."),
      logLabel: "deleting category",
    });

    if (wasDeleted) {
      await loadCategories();
    }
  }, [executeCrudAction, formState.id, loadCategories]);

  const availableLetters = useMemo(
    () =>
      [...new Set(categories.map((category) => category.name.charAt(0).toUpperCase()))].sort(),
    [categories]
  );

  return {
    availableLetters,
    errorMessage,
    successMessage,
    filteredCategories,
    formState,
    handleCancel,
    handleCreate,
    handleDelete,
    handleSave,
    handleSortChange,
    isCreating,
    isLoading,
    isSaving,
    loadCategories,
    nameLength,
    searchText,
    selectedCategoryId: selectedId,
    setNameLength,
    setSearchText,
    setStartsWith,
    sortDirection,
    sortKey,
    startsWith,
    updateField,
    onSelectCategory: selectEntity,
  };
}
