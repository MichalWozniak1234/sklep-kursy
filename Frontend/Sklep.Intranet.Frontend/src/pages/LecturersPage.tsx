import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import LecturerFilters from "../components/lecturers/LecturerFilters";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import { lecturerApi } from "../api/lecturerApi";
import type {
  CreateLecturerRequest,
  Lecturer,
  UpdateLecturerRequest,
} from "../types/lecturer";

interface LecturerFormState {
  id: number | null;
  firstName: string;
  lastName: string;
}

const emptyFormState: LecturerFormState = {
  id: null,
  firstName: "",
  lastName: "",
};

type LecturerSortKey = "id" | "firstName" | "lastName" | "fullName";
type SortDirection = "asc" | "desc";

const numericLecturerSortKeys: LecturerSortKey[] = ["id"];

export default function LecturersPage() {
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [selectedLecturerId, setSelectedLecturerId] = useState<number | null>(null);
  const [formState, setFormState] = useState<LecturerFormState>(emptyFormState);
  const [searchText, setSearchText] = useState("");
  const [firstNameText, setFirstNameText] = useState("");
  const [lastNameText, setLastNameText] = useState("");
  const [sortKey, setSortKey] = useState<LecturerSortKey>("fullName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadLecturers() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await lecturerApi.getAllLecturers();
      setLecturers(data);

      if (data.length > 0) {
        const selectedLecturer =
          data.find((lecturer) => lecturer.id === selectedLecturerId) ?? data[0];

        setSelectedLecturerId(selectedLecturer.id);
        fillFormFromLecturer(selectedLecturer);
      } else {
        setSelectedLecturerId(null);
        setFormState(emptyFormState);
      }
    } catch (error) {
      console.error("Error while loading lecturers:", error);
      setErrorMessage("Nie udalo sie pobrac prowadzacych z API.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadLecturers();
  }, []);

  function fillFormFromLecturer(lecturer: Lecturer) {
    setFormState({
      id: lecturer.id,
      firstName: lecturer.firstName,
      lastName: lecturer.lastName,
    });
  }

  function handleSelectLecturer(lecturer: Lecturer) {
    setSelectedLecturerId(lecturer.id);
    fillFormFromLecturer(lecturer);
  }

  function handleNewLecturer() {
    setSelectedLecturerId(null);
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
      if (!formState.firstName.trim() || !formState.lastName.trim()) {
        setErrorMessage("Imie i nazwisko prowadzacego sa wymagane.");
        return;
      }

      if (formState.id === null) {
        const createRequest: CreateLecturerRequest = {
          firstName: formState.firstName.trim(),
          lastName: formState.lastName.trim(),
        };

        await lecturerApi.createLecturer(createRequest);
      } else {
        const updateRequest: UpdateLecturerRequest = {
          id: formState.id,
          firstName: formState.firstName.trim(),
          lastName: formState.lastName.trim(),
        };

        await lecturerApi.updateLecturer(updateRequest);
      }

      await loadLecturers();
    } catch (error) {
      console.error("Error while saving lecturer:", error);
      setErrorMessage("Nie udalo sie zapisac prowadzacego.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac tego prowadzacego?");
    if (!confirmed) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      await lecturerApi.deleteLecturer(formState.id);
      await loadLecturers();
    } catch (error) {
      console.error("Error while deleting lecturer:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie usunac prowadzacego.");
      } else {
        setErrorMessage("Nie udalo sie usunac prowadzacego.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    const selectedLecturer = lecturers.find(
      (lecturer) => lecturer.id === selectedLecturerId
    );

    if (selectedLecturer) {
      fillFormFromLecturer(selectedLecturer);
      return;
    }

    setFormState(emptyFormState);
  }

  function handleSortChange(nextSortKey: LecturerSortKey) {
    if (sortKey === nextSortKey) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextSortKey);
    setSortDirection(numericLecturerSortKeys.includes(nextSortKey) ? "desc" : "asc");
  }

  const filteredLecturers = useMemo(() => {
    const filtered = lecturers.filter((lecturer) => {
      const matchesText = lecturer.fullName.toLowerCase().includes(searchText.toLowerCase());
      const matchesFirstName = lecturer.firstName
        .toLowerCase()
        .includes(firstNameText.toLowerCase());
      const matchesLastName = lecturer.lastName
        .toLowerCase()
        .includes(lastNameText.toLowerCase());

      return matchesText && matchesFirstName && matchesLastName;
    });

    return [...filtered].sort((left, right) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "id") {
        return (left.id - right.id) * direction;
      }

      return left[sortKey].localeCompare(right[sortKey]) * direction;
    });
  }, [firstNameText, lastNameText, lecturers, searchText, sortDirection, sortKey]);

  return (
    <AdminPageLayout
      title="Panel prowadzacych"
      description="Aktualizuj baze ekspertow i utrzymuj przypisania prowadzacych do kursow."
      errorMessage={errorMessage}
      detailsTitle={formState.id === null ? "Nowy prowadzacy" : "Edycja prowadzacego"}
      listTitle="Prowadzacy"
      filters={
        <LecturerFilters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          firstNameText={firstNameText}
          onFirstNameTextChange={setFirstNameText}
          lastNameText={lastNameText}
          onLastNameTextChange={setLastNameText}
          sortMode={sortKey}
          onSortModeChange={(value) => setSortKey(value as LecturerSortKey)}
          onRefresh={() => void loadLecturers()}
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
                  <button className="sort-button" onClick={() => handleSortChange("firstName")}>
                    Imie
                    {sortKey === "firstName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("lastName")}>
                    Nazwisko
                    {sortKey === "lastName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("fullName")}>
                    Pelne imie i nazwisko
                    {sortKey === "fullName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredLecturers.map((lecturer) => (
                <tr
                  key={lecturer.id}
                  className={selectedLecturerId === lecturer.id ? "selected-row" : ""}
                  onClick={() => handleSelectLecturer(lecturer)}
                >
                  <td>{lecturer.id}</td>
                  <td>{lecturer.firstName}</td>
                  <td>{lecturer.lastName}</td>
                  <td>{lecturer.fullName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
      details={
        <div className="details-form">
          <div className="field">
            <label htmlFor="firstName">Imie</label>
            <input
              id="firstName"
              name="firstName"
              value={formState.firstName}
              onChange={handleInputChange}
            />
          </div>

          <div className="field">
            <label htmlFor="lastName">Nazwisko</label>
            <input
              id="lastName"
              name="lastName"
              value={formState.lastName}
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

            <button className="btn btn-primary" onClick={handleNewLecturer} disabled={isSaving}>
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
      }
    />
  );
}
