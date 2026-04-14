import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { categoryApi } from "../api/categoryApi";
import CategoryFilters from "../components/categories/CategoryFilters";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "../types/category";

interface CategoryFormState {
  id: number | null;
  name: string;
}

const emptyFormState: CategoryFormState = {
  id: null,
  name: "",
};

type CategorySortKey = "id" | "name";
type SortDirection = "asc" | "desc";

const numericCategorySortKeys: CategorySortKey[] = ["id"];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [formState, setFormState] = useState<CategoryFormState>(emptyFormState);
  const [searchText, setSearchText] = useState("");
  const [startsWith, setStartsWith] = useState("");
  const [nameLength, setNameLength] = useState("all");
  const [sortKey, setSortKey] = useState<CategorySortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadCategories() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await categoryApi.getAllCategories();
      setCategories(data);

      if (data.length > 0) {
        const selectedCategory =
          data.find((category) => category.id === selectedCategoryId) ?? data[0];

        setSelectedCategoryId(selectedCategory.id);
        fillFormFromCategory(selectedCategory);
      } else {
        setSelectedCategoryId(null);
        setFormState(emptyFormState);
      }
    } catch (error) {
      console.error("Error while loading categories:", error);
      setErrorMessage("Nie udalo sie pobrac kategorii z API.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadCategories();
  }, []);

  function fillFormFromCategory(category: Category) {
    setFormState({
      id: category.id,
      name: category.name,
    });
  }

  function handleSelectCategory(category: Category) {
    setSelectedCategoryId(category.id);
    fillFormFromCategory(category);
  }

  function handleNewCategory() {
    setSelectedCategoryId(null);
    setFormState(emptyFormState);
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;

    setFormState((previousState) => ({
      ...previousState,
      [name]: value,
    }));
  }

  async function handleSave() {
    setIsSaving(true);
    setErrorMessage("");

    try {
      if (!formState.name.trim()) {
        setErrorMessage("Nazwa kategorii jest wymagana.");
        return;
      }

      if (formState.id === null) {
        const createRequest: CreateCategoryRequest = {
          name: formState.name.trim(),
        };

        await categoryApi.createCategory(createRequest);
      } else {
        const updateRequest: UpdateCategoryRequest = {
          id: formState.id,
          name: formState.name.trim(),
        };

        await categoryApi.updateCategory(updateRequest);
      }

      await loadCategories();
    } catch (error) {
      console.error("Error while saving category:", error);
      setErrorMessage("Nie udalo sie zapisac kategorii.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac te kategorie?");
    if (!confirmed) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      await categoryApi.deleteCategory(formState.id);
      await loadCategories();
    } catch (error) {
      console.error("Error while deleting category:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie usunac kategorii.");
      } else {
        setErrorMessage("Nie udalo sie usunac kategorii.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    const selectedCategory = categories.find(
      (category) => category.id === selectedCategoryId
    );

    if (selectedCategory) {
      fillFormFromCategory(selectedCategory);
      return;
    }

    setFormState(emptyFormState);
  }

  function handleSortChange(nextSortKey: CategorySortKey) {
    if (sortKey === nextSortKey) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextSortKey);
    setSortDirection(numericCategorySortKeys.includes(nextSortKey) ? "desc" : "asc");
  }

  const filteredCategories = useMemo(() => {
    const filtered = categories.filter((category) => {
      const normalizedName = category.name.toLowerCase();
      const matchesText = normalizedName.includes(searchText.toLowerCase());
      const matchesFirstLetter =
        !startsWith || normalizedName.startsWith(startsWith.toLowerCase());
      const matchesLength =
        nameLength === "all" ||
        (nameLength === "short" && category.name.length <= 8) ||
        (nameLength === "long" && category.name.length > 8);

      return matchesText && matchesFirstLetter && matchesLength;
    });

    return [...filtered].sort((left, right) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "id") {
        return (left.id - right.id) * direction;
      }

      return left.name.localeCompare(right.name) * direction;
    });
  }, [categories, nameLength, searchText, sortDirection, sortKey, startsWith]);

  const availableLetters = useMemo(() => {
    return [...new Set(categories.map((category) => category.name.charAt(0).toUpperCase()))].sort();
  }, [categories]);

  return (
    <AdminPageLayout
      title="Panel kategorii"
      description="Utrzymuj porzadek w ofercie i szybko zarzadzaj slownikiem kategorii."
      errorMessage={errorMessage}
      detailsTitle={formState.id === null ? "Nowa kategoria" : "Edycja kategorii"}
      listTitle="Kategorie"
      filters={
        <CategoryFilters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          startsWith={startsWith}
          onStartsWithChange={setStartsWith}
          nameLength={nameLength}
          onNameLengthChange={setNameLength}
          letters={availableLetters}
          onRefresh={() => void loadCategories()}
        />
      }
      list={
        isLoading ? (
          <div className="empty-box">Ladowanie...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("id")}>
                    Id{sortKey === "id" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("name")}>
                    Nazwa{sortKey === "name" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((category) => (
                <tr
                  key={category.id}
                  className={selectedCategoryId === category.id ? "selected-row" : ""}
                  onClick={() => handleSelectCategory(category)}
                >
                  <td>{category.id}</td>
                  <td>{category.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
      details={
        <div className="details-form">
          <div className="field">
            <label htmlFor="name">Nazwa</label>
            <input
              id="name"
              name="name"
              value={formState.name}
              onChange={handleInputChange}
            />
          </div>

          <div className="actions-row">
            <button
              className="btn btn-success"
              onClick={() => void handleSave()}
              disabled={isSaving}
            >
              {isSaving ? "Zapisywanie..." : "Zapisz"}
            </button>

            <button className="btn btn-secondary" onClick={handleCancel} disabled={isSaving}>
              Anuluj
            </button>

            <button className="btn btn-primary" onClick={handleNewCategory} disabled={isSaving}>
              Nowa
            </button>

            {formState.id !== null ? (
              <button
                className="btn btn-danger"
                onClick={() => void handleDelete()}
                disabled={isSaving}
              >
                Usun
              </button>
            ) : null}
          </div>
        </div>
      }
    />
  );
}
