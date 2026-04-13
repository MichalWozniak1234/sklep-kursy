import { useEffect, useMemo, useState } from "react";
import { categoryApi } from "../api/categoryApi";
import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "../types/category";
import "../styles/admin-theme.css";

interface CategoryFormState {
  id: number | null;
  name: string;
}

const emptyFormState: CategoryFormState = {
  id: null,
  name: "",
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [formState, setFormState] = useState<CategoryFormState>(emptyFormState);
  const [searchText, setSearchText] = useState("");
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
      setErrorMessage("Nie udało się pobrać kategorii z API.");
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
      setErrorMessage("Nie udało się zapisać kategorii.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunąć tę kategorię?");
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
      setErrorMessage("Nie udało się usunąć kategorii.");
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

  const filteredCategories = useMemo(() => {
    return categories.filter((category) =>
      category.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [categories, searchText]);

  return (
    <div className="admin-page">
      <header className="topbar">SklepA — Panel kategorii</header>

      <div className="admin-content">
        <section className="panel filters-panel">
          <div className="panel-header">Filtry</div>

          <div className="filters-grid">
            <div className="field">
              <label htmlFor="searchText">Szukaj</label>
              <input
                id="searchText"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Nazwa kategorii..."
              />
            </div>

            <div className="actions-row">
              <button className="btn btn-success" onClick={() => void loadCategories()}>
                Odśwież
              </button>
            </div>
          </div>
        </section>

        {errorMessage ? <div className="error-box">{errorMessage}</div> : null}

        <div className="split-layout">
          <section className="panel list-panel">
            <div className="panel-header">Kategorie</div>

            {isLoading ? (
              <div className="empty-box">Ładowanie...</div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Id</th>
                    <th>Nazwa</th>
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
            )}
          </section>

          <section className="panel details-panel">
            <div className="panel-header">
              {formState.id === null ? "Nowa kategoria" : "Edycja kategorii"}
            </div>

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

                <button
                  className="btn btn-secondary"
                  onClick={handleCancel}
                  disabled={isSaving}
                >
                  Anuluj
                </button>

                <button
                  className="btn btn-primary"
                  onClick={handleNewCategory}
                  disabled={isSaving}
                >
                  Nowa
                </button>

                {formState.id !== null ? (
                  <button
                    className="btn btn-danger"
                    onClick={() => void handleDelete()}
                    disabled={isSaving}
                  >
                    Usuń
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}