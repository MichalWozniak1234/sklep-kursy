import { useEffect, useMemo, useState } from "react";
import { categoryApi } from "../api/categoryApi";
import { courseApi } from "../api/courseApi";
import { lecturerApi } from "../api/lecturerApi";
import type { Category } from "../types/category";
import type { Course, CreateCourseRequest, UpdateCourseRequest } from "../types/course";
import type { Lecturer } from "../types/lecturer";
import "../styles/admin-theme.css";

interface CourseFormState {
  id: number | null;
  code: string;
  title: string;
  description: string;
  price: string;
  categoryId: string;
  lecturerId: string;
  categoryName: string;
  lecturerFullName: string;
}

const emptyFormState: CourseFormState = {
  id: null,
  code: "",
  title: "",
  description: "",
  price: "",
  categoryId: "",
  lecturerId: "",
  categoryName: "",
  lecturerFullName: "",
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [formState, setFormState] = useState<CourseFormState>(emptyFormState);
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadCourses() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await courseApi.getAllCourses();
      setCourses(data);

      if (data.length > 0) {
        const selectedCourse =
          data.find((course) => course.id === selectedCourseId) ?? data[0];

        setSelectedCourseId(selectedCourse.id);
        fillFormFromCourse(selectedCourse);
      } else {
        setSelectedCourseId(null);
        setFormState(emptyFormState);
      }
    } catch (error) {
      console.error("Error while loading courses:", error);
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadCategories() {
    try {
      const data = await categoryApi.getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Error while loading categories:", error);
      setErrorMessage("Nie udalo sie pobrac kategorii z API.");
    }
  }

  async function loadLecturers() {
    try {
      const data = await lecturerApi.getAllLecturers();
      setLecturers(data);
    } catch (error) {
      console.error("Error while loading lecturers:", error);
      setErrorMessage("Nie udalo sie pobrac prowadzacych z API.");
    }
  }

  useEffect(() => {
    void loadCourses();
    void loadCategories();
    void loadLecturers();
  }, []);

  function fillFormFromCourse(course: Course) {
    setFormState({
      id: course.id,
      code: course.code,
      title: course.title,
      description: course.description,
      price: course.price.toString(),
      categoryId: course.categoryId.toString(),
      lecturerId: course.lecturerId.toString(),
      categoryName: course.categoryName,
      lecturerFullName: course.lecturerFullName,
    });
  }

  function handleSelectCourse(course: Course) {
    setSelectedCourseId(course.id);
    fillFormFromCourse(course);
  }

  function handleNewCourse() {
    setSelectedCourseId(null);
    setFormState(emptyFormState);
  }

  function handleInputChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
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
      const parsedPrice = Number(formState.price);
      const parsedCategoryId = Number(formState.categoryId);
      const parsedLecturerId = Number(formState.lecturerId);

      if (
        !formState.code.trim() ||
        !formState.title.trim() ||
        Number.isNaN(parsedPrice) ||
        parsedPrice <= 0 ||
        Number.isNaN(parsedCategoryId) ||
        parsedCategoryId <= 0 ||
        Number.isNaN(parsedLecturerId) ||
        parsedLecturerId <= 0
      ) {
        setErrorMessage("Uzupelnij poprawnie kod, tytul, cene, kategorie i prowadzacego.");
        return;
      }

      if (formState.id === null) {
        const createRequest: CreateCourseRequest = {
          code: formState.code.trim(),
          title: formState.title.trim(),
          description: formState.description.trim(),
          price: parsedPrice,
          categoryId: parsedCategoryId,
          lecturerId: parsedLecturerId,
        };

        await courseApi.createCourse(createRequest);
      } else {
        const updateRequest: UpdateCourseRequest = {
          id: formState.id,
          code: formState.code.trim(),
          title: formState.title.trim(),
          description: formState.description.trim(),
          price: parsedPrice,
          categoryId: parsedCategoryId,
          lecturerId: parsedLecturerId,
        };

        await courseApi.updateCourse(updateRequest);
      }

      await loadCourses();
    } catch (error) {
      console.error("Error while saving course:", error);
      setErrorMessage("Nie udalo sie zapisac kursu.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac ten kurs?");
    if (!confirmed) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      await courseApi.deleteCourse(formState.id);
      await loadCourses();
    } catch (error) {
      console.error("Error while deleting course:", error);
      setErrorMessage("Nie udalo sie usunac kursu.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    const selectedCourse = courses.find((course) => course.id === selectedCourseId);

    if (selectedCourse) {
      fillFormFromCourse(selectedCourse);
      return;
    }

    setFormState(emptyFormState);
  }

  const filteredCourses = useMemo(() => {
    return courses.filter((course) =>
      `${course.code} ${course.title} ${course.description} ${course.categoryName} ${course.lecturerFullName}`
        .toLowerCase()
        .includes(searchText.toLowerCase())
    );
  }, [courses, searchText]);

  return (
    <div className="admin-page">
      <header className="topbar">SklepA - Panel kursow</header>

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
                placeholder="Kod, tytul, opis, kategoria..."
              />
            </div>

            <div className="actions-row">
              <button className="btn btn-success" onClick={() => void loadCourses()}>
                Odswiez
              </button>
            </div>
          </div>
        </section>

        {errorMessage ? <div className="error-box">{errorMessage}</div> : null}

        <div className="split-layout">
          <section className="panel list-panel">
            <div className="panel-header">Kursy</div>

            {isLoading ? (
              <div className="empty-box">Ladowanie...</div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Id</th>
                    <th>Kod</th>
                    <th>Nazwa</th>
                    <th>Cena</th>
                    <th>Kategoria</th>
                    <th>Prowadzacy</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.map((course) => (
                    <tr
                      key={course.id}
                      className={selectedCourseId === course.id ? "selected-row" : ""}
                      onClick={() => handleSelectCourse(course)}
                    >
                      <td>{course.id}</td>
                      <td>{course.code}</td>
                      <td>{course.title}</td>
                      <td>{course.price.toFixed(2)} zl</td>
                      <td>{course.categoryName || "-"}</td>
                      <td>{course.lecturerFullName || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="panel details-panel">
            <div className="panel-header">
              {formState.id === null ? "Nowy kurs" : "Edycja kursu"}
            </div>

            <div className="details-form">
              <div className="field">
                <label htmlFor="code">Kod</label>
                <input
                  id="code"
                  name="code"
                  value={formState.code}
                  onChange={handleInputChange}
                />
              </div>

              <div className="field">
                <label htmlFor="title">Nazwa</label>
                <input
                  id="title"
                  name="title"
                  value={formState.title}
                  onChange={handleInputChange}
                />
              </div>

              <div className="field">
                <label htmlFor="description">Opis</label>
                <textarea
                  id="description"
                  name="description"
                  value={formState.description}
                  onChange={handleInputChange}
                  rows={5}
                />
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="price">Cena</label>
                  <input
                    id="price"
                    name="price"
                    value={formState.price}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="field">
                  <label htmlFor="categoryId">Kategoria</label>
                  <select
                    id="categoryId"
                    name="categoryId"
                    value={formState.categoryId}
                    onChange={handleInputChange}
                  >
                    <option value="">Wybierz kategorie</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="lecturerId">Prowadzacy</label>
                <select
                  id="lecturerId"
                  name="lecturerId"
                  value={formState.lecturerId}
                  onChange={handleInputChange}
                >
                  <option value="">Wybierz prowadzacego</option>
                  {lecturers.map((lecturer) => (
                    <option key={lecturer.id} value={lecturer.id}>
                      {lecturer.fullName}
                    </option>
                  ))}
                </select>
              </div>

              {formState.id !== null ? (
                <div className="form-grid-2">
                  <div className="field">
                    <label>Kategoria</label>
                    <input value={formState.categoryName} readOnly />
                  </div>

                  <div className="field">
                    <label>Prowadzacy</label>
                    <input value={formState.lecturerFullName} readOnly />
                  </div>
                </div>
              ) : null}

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
                  onClick={handleNewCourse}
                  disabled={isSaving}
                >
                  Nowy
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
          </section>
        </div>
      </div>
    </div>
  );
}
