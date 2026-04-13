import { useEffect, useMemo, useState } from "react";
import { lecturerApi } from "../api/lecturerApi";
import type {
  CreateLecturerRequest,
  Lecturer,
  UpdateLecturerRequest,
} from "../types/lecturer";
import "../styles/admin-theme.css";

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

export default function LecturersPage() {
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);
  const [selectedLecturerId, setSelectedLecturerId] = useState<number | null>(null);
  const [formState, setFormState] = useState<LecturerFormState>(emptyFormState);
  const [searchText, setSearchText] = useState("");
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
      setErrorMessage("Nie udalo sie usunac prowadzacego.");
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

  const filteredLecturers = useMemo(() => {
    return lecturers.filter((lecturer) =>
      lecturer.fullName.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [lecturers, searchText]);

  return (
    <div className="admin-page">
      <header className="topbar">SklepA - Panel prowadzacych</header>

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
                placeholder="Imie i nazwisko..."
              />
            </div>

            <div className="actions-row">
              <button className="btn btn-success" onClick={() => void loadLecturers()}>
                Odswiez
              </button>
            </div>
          </div>
        </section>

        {errorMessage ? <div className="error-box">{errorMessage}</div> : null}

        <div className="split-layout">
          <section className="panel list-panel">
            <div className="panel-header">Prowadzacy</div>

            {isLoading ? (
              <div className="empty-box">Ladowanie...</div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Id</th>
                    <th>Imie</th>
                    <th>Nazwisko</th>
                    <th>Pelne imie i nazwisko</th>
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
            )}
          </section>

          <section className="panel details-panel">
            <div className="panel-header">
              {formState.id === null ? "Nowy prowadzacy" : "Edycja prowadzacego"}
            </div>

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

                <button
                  className="btn btn-secondary"
                  onClick={handleCancel}
                  disabled={isSaving}
                >
                  Anuluj
                </button>

                <button
                  className="btn btn-primary"
                  onClick={handleNewLecturer}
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
