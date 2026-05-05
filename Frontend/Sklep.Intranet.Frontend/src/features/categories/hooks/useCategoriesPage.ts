import { useCallback, useEffect, useMemo, useState } from "react";
import { categoryApi } from "@/features/categories/api/categoryApi";
import {
  getCategoriesApiErrorMessage,
  getCategoryValidationResult,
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
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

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

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );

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
    setSort,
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
      setErrorMessage("Nie udało się pobrać kategorii z API.");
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
      setFormState((currentFormState) => {
        const nextFormState = {
          ...currentFormState,
          [field]: value,
        };
        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getCategoryValidationResult(nextFormState);
          setValidationErrors(validationResult.fieldErrors);
          setErrorMessage(validationResult.message);
        }

        return nextFormState;
      });
    },
    [setFormState, validationErrors]
  );

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    restoreFormState(categories);
  }, [categories, restoreFormState]);

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
  }, [resetSelection]);

  const handleSelectCategory = useCallback(
    (category: Category) => {
      setValidationErrors({});
      selectEntity(category);
    },
    [selectEntity]
  );

  const handleSave = useCallback(async () => {
    const validationResult = getCategoryValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => categoryApi.createCategory(toCreateCategoryRequest(formState))
          : async () => categoryApi.updateCategory(toUpdateCategoryRequest(formState)),
      errorMessage: "Nie udało się zapisać kategorii.",
      getErrorMessage: (error) =>
        getCategoriesApiErrorMessage(error, "Nie udało się zapisać kategorii."),
      logLabel: "saving category",
      successMessage: "zapisano pomyślnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedCategory = saveResult.data;
      setValidationErrors({});
      setCategories((currentCategories) => {
        if (isCreatingNow) {
          return [savedCategory, ...currentCategories];
        }

        return currentCategories.map((category) =>
          category.id === savedCategory.id ? savedCategory : category
        );
      });
      selectEntity(savedCategory);

      if (isCreatingNow) {
        setSort("id", "desc");
        setTableResetToFirstPageKey((currentKey) => currentKey + 1);
      }
    }
  }, [executeCrudActionWithResult, formState, selectEntity, setSort]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunąć te kategorie?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => categoryApi.deleteCategory(formState.id!),
      errorMessage: "Nie udało się usunąć kategorii.",
      getErrorMessage: (error) =>
        getCategoriesApiErrorMessage(error, "Nie udało się usunąć kategorii."),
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
    tableResetToFirstPageKey,
    updateField,
    validationErrors,
    onSelectCategory: handleSelectCategory,
  };
}
