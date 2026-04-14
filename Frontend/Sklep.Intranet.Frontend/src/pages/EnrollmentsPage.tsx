import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { buyerApi } from "../api/buyerApi";
import { courseApi } from "../api/courseApi";
import { enrollmentApi } from "../api/enrollmentApi";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import EnrollmentFilters from "../components/enrollments/EnrollmentFilters";
import type { Buyer } from "../types/buyer";
import type { Course } from "../types/course";
import type { Enrollment, UpdateEnrollmentStatusRequest } from "../types/enrollment";

type EnrollmentSortKey =
  | "id"
  | "buyerFullName"
  | "courseCode"
  | "courseTitle"
  | "statusLabel"
  | "progressPercentage";
type SortDirection = "asc" | "desc";

interface EnrollmentStatusFormState {
  id: number | null;
  status: string;
  completedAt: string;
  expiresAt: string;
}

const emptyStatusFormState: EnrollmentStatusFormState = {
  id: null,
  status: "0",
  completedAt: "",
  expiresAt: "",
};

const numericEnrollmentSortKeys: EnrollmentSortKey[] = ["id", "progressPercentage"];

const enrollmentStatusOptions = [
  { value: "0", label: "Aktywny" },
  { value: "1", label: "Ukonczony" },
  { value: "2", label: "Zablokowany" },
  { value: "3", label: "Wygasly" },
  { value: "4", label: "Anulowany" },
];

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<number | null>(null);
  const [statusFormState, setStatusFormState] = useState<EnrollmentStatusFormState>(emptyStatusFormState);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [buyerFilter, setBuyerFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [sortKey, setSortKey] = useState<EnrollmentSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadEnrollments() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await enrollmentApi.getAllEnrollments();
      setEnrollments(data);

      if (data.length > 0) {
        const selectedEnrollment = data.find((item) => item.id === selectedEnrollmentId) ?? data[0];
        setSelectedEnrollmentId(selectedEnrollment.id);
        fillStatusForm(selectedEnrollment);
      } else {
        setSelectedEnrollmentId(null);
        setStatusFormState(emptyStatusFormState);
      }
    } catch (error) {
      console.error("Error while loading enrollments:", error);
      setErrorMessage("Nie udalo sie pobrac zapisow z API.");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadBuyers() {
    try {
      setBuyers(await buyerApi.getAllBuyers());
    } catch (error) {
      console.error("Error while loading buyers:", error);
      setErrorMessage("Nie udalo sie pobrac kupujacych z API.");
    }
  }

  async function loadCourses() {
    try {
      setCourses(await courseApi.getAllCourses());
    } catch (error) {
      console.error("Error while loading courses:", error);
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
    }
  }

  useEffect(() => {
    void loadEnrollments();
    void loadBuyers();
    void loadCourses();
  }, []);

  function fillStatusForm(enrollment: Enrollment) {
    setStatusFormState({
      id: enrollment.id,
      status: enrollment.status.toString(),
      completedAt: enrollment.completedAt ? enrollment.completedAt.slice(0, 16) : "",
      expiresAt: enrollment.expiresAt ? enrollment.expiresAt.slice(0, 16) : "",
    });
  }

  function handleSelectEnrollment(enrollment: Enrollment) {
    setSelectedEnrollmentId(enrollment.id);
    fillStatusForm(enrollment);
  }

  function handleStatusInputChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setStatusFormState((previousState) => ({ ...previousState, [name]: value }));
  }

  async function handleUpdateStatus() {
    if (statusFormState.id === null) {
      return;
    }

    setIsUpdatingStatus(true);
    setErrorMessage("");

    try {
      const request: UpdateEnrollmentStatusRequest = {
        id: statusFormState.id,
        status: Number(statusFormState.status),
        completedAt: statusFormState.completedAt ? new Date(statusFormState.completedAt).toISOString() : null,
        expiresAt: statusFormState.expiresAt ? new Date(statusFormState.expiresAt).toISOString() : null,
      };

      await enrollmentApi.updateEnrollmentStatus(request);
      await loadEnrollments();
    } catch (error) {
      console.error("Error while updating enrollment status:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie zaktualizowac statusu zapisu.");
      } else {
        setErrorMessage("Nie udalo sie zaktualizowac statusu zapisu.");
      }
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  function handleSortChange(nextSortKey: EnrollmentSortKey) {
    if (sortKey === nextSortKey) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextSortKey);
    setSortDirection(numericEnrollmentSortKeys.includes(nextSortKey) ? "desc" : "asc");
  }

  const filteredEnrollments = useMemo(() => {
    const filtered = enrollments.filter((enrollment) => {
      const haystack =
        `${enrollment.buyerFullName} ${enrollment.buyerEmail} ${enrollment.courseCode} ${enrollment.courseTitle} ${enrollment.orderNumber} ${enrollment.statusLabel}`.toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || enrollment.status === Number(statusFilter);
      const matchesBuyer = !buyerFilter || enrollment.buyerProfileId === Number(buyerFilter);
      const matchesCourse = !courseFilter || enrollment.courseId === Number(courseFilter);
      return matchesText && matchesStatus && matchesBuyer && matchesCourse;
    });

    return [...filtered].sort((left, right) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "id" || sortKey === "progressPercentage") {
        return (left[sortKey] - right[sortKey]) * direction;
      }

      return left[sortKey].localeCompare(right[sortKey]) * direction;
    });
  }, [enrollments, searchText, statusFilter, buyerFilter, courseFilter, sortKey, sortDirection]);

  const selectedEnrollment = enrollments.find((item) => item.id === selectedEnrollmentId) ?? null;

  return (
    <AdminPageLayout
      title="Panel zapisow"
      description="Przegladaj zapisy na kursy i zmieniaj ich status."
      errorMessage={errorMessage}
      detailsTitle="Szczegoly zapisu"
      listTitle="Zapisy"
      filters={
        <EnrollmentFilters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          buyerId={buyerFilter}
          onBuyerIdChange={setBuyerFilter}
          courseId={courseFilter}
          onCourseIdChange={setCourseFilter}
          buyers={buyers}
          courses={courses}
          onRefresh={() => void loadEnrollments()}
        />
      }
      list={
        isLoading ? (
          <div className="empty-box">Ladowanie...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th><button className="sort-button" onClick={() => handleSortChange("id")}>Id{sortKey === "id" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("buyerFullName")}>Kupujacy{sortKey === "buyerFullName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("courseCode")}>Kod kursu{sortKey === "courseCode" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("courseTitle")}>Kurs{sortKey === "courseTitle" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("statusLabel")}>Status{sortKey === "statusLabel" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("progressPercentage")}>Postep{sortKey === "progressPercentage" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
              </tr>
            </thead>
            <tbody>
              {filteredEnrollments.map((enrollment) => (
                <tr
                  key={enrollment.id}
                  className={selectedEnrollmentId === enrollment.id ? "selected-row" : ""}
                  onClick={() => handleSelectEnrollment(enrollment)}
                >
                  <td>{enrollment.id}</td>
                  <td>{enrollment.buyerFullName}</td>
                  <td>{enrollment.courseCode}</td>
                  <td>{enrollment.courseTitle}</td>
                  <td>{enrollment.statusLabel}</td>
                  <td>{enrollment.progressPercentage.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
      details={
        selectedEnrollment ? (
          <div className="details-form">
            <div className="field">
              <label>Kupujacy</label>
              <input value={selectedEnrollment.buyerFullName} readOnly />
            </div>
            <div className="field">
              <label>Email kupujacego</label>
              <input value={selectedEnrollment.buyerEmail} readOnly />
            </div>
            <div className="field">
              <label>Zamowienie</label>
              <input value={selectedEnrollment.orderNumber} readOnly />
            </div>
            <div className="field">
              <label>Kurs</label>
              <input value={`${selectedEnrollment.courseCode} - ${selectedEnrollment.courseTitle}`} readOnly />
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Status</label>
                <select name="status" value={statusFormState.status} onChange={handleStatusInputChange}>
                  {enrollmentStatusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Postep</label>
                <input value={`${selectedEnrollment.progressPercentage.toFixed(2)}%`} readOnly />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Aktywowano</label>
                <input value={new Date(selectedEnrollment.activatedAt).toLocaleString()} readOnly />
              </div>
              <div className="field">
                <label>Data utworzenia</label>
                <input value={new Date(selectedEnrollment.createDatetimeAt).toLocaleString()} readOnly />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="completedAt">Data ukonczenia</label>
                <input
                  id="completedAt"
                  name="completedAt"
                  type="datetime-local"
                  value={statusFormState.completedAt}
                  onChange={handleStatusInputChange}
                />
              </div>
              <div className="field">
                <label htmlFor="expiresAt">Data wygasniecia</label>
                <input
                  id="expiresAt"
                  name="expiresAt"
                  type="datetime-local"
                  value={statusFormState.expiresAt}
                  onChange={handleStatusInputChange}
                />
              </div>
            </div>
            <div className="actions-row">
              <button className="btn btn-primary" onClick={() => void handleUpdateStatus()} disabled={isUpdatingStatus}>
                {isUpdatingStatus ? "Zmiana statusu..." : "Zmien status"}
              </button>
            </div>
          </div>
        ) : (
          <div className="empty-box">Wybierz zapis z listy.</div>
        )
      }
    />
  );
}
