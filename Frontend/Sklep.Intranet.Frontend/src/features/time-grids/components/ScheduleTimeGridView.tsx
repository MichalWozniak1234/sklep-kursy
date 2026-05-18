import { useEffect, useMemo, useState } from "react";
import { AdminFeedbackContext } from "@/components/common/AdminFeedbackContext";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Panel from "@/components/common/Panel";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { courseDeliveryFormApi } from "@/features/course-delivery-forms/api/courseDeliveryFormApi";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";
import { deliveryModeApi } from "@/features/delivery-modes/api/deliveryModeApi";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";
import { scheduleWeekTypeApi } from "@/features/schedule-week-types/api/scheduleWeekTypeApi";
import type { ScheduleWeekType } from "@/features/schedule-week-types/types/scheduleWeekType";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import type { Semester } from "@/features/semesters/types/semester";
import { timeGridApi } from "@/features/time-grids/api/timeGridApi";
import type {
  CreateTimeGridRequest,
  TimeGrid,
  TimeGridFormState,
  TimeGridSemesterRangeDto,
} from "@/features/time-grids/types/timeGrid";

const dayOptions = [
  { value: "1", short: "Pn", label: "Poniedzialek" },
  { value: "2", short: "Wt", label: "Wtorek" },
  { value: "3", short: "Sr", label: "Sroda" },
  { value: "4", short: "Cz", label: "Czwartek" },
  { value: "5", short: "Pt", label: "Piatek" },
  { value: "6", short: "So", label: "Sobota" },
  { value: "7", short: "Nd", label: "Niedziela" },
];

const emptyFormState: TimeGridFormState = {
  id: null,
  name: "",
  weekType: "",
  allowedDays: [],
  preferredStartTime: "08:00",
  preferredEndTime: "20:00",
  preferredCourseDeliveryForms: "",
  allowedCourseDeliveryForms: "",
  audienceGroup: "",
  priority: "0",
  isActive: true,
};

function splitCsv(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function joinCsv(values: string[]): string {
  return values.join(", ");
}

function toFormState(grid: TimeGrid): TimeGridFormState {
  return {
    id: grid.id,
    name: grid.name,
    weekType: grid.weekType,
    allowedDays: splitCsv(grid.allowedDays),
    preferredStartTime: grid.preferredStartTime,
    preferredEndTime: grid.preferredEndTime,
    preferredCourseDeliveryForms: grid.preferredCourseDeliveryForms,
    allowedCourseDeliveryForms: grid.allowedCourseDeliveryForms,
    audienceGroup: grid.audienceGroup,
    priority: String(grid.priority),
    isActive: grid.isActive,
  };
}

function toRequest(form: TimeGridFormState): CreateTimeGridRequest {
  return {
    name: form.name.trim(),
    weekType: form.weekType.trim(),
    allowedDays: joinCsv(form.allowedDays),
    preferredStartTime: form.preferredStartTime,
    preferredEndTime: form.preferredEndTime,
    preferredCourseDeliveryForms: form.preferredCourseDeliveryForms.trim(),
    allowedCourseDeliveryForms: form.allowedCourseDeliveryForms.trim(),
    audienceGroup: form.audienceGroup.trim(),
    priority: Number(form.priority) || 0,
    isActive: form.isActive,
  };
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    error.response &&
    typeof error.response === "object" &&
    "data" in error.response
  ) {
    const data = error.response.data as { message?: unknown };
    if (typeof data.message === "string") {
      return data.message;
    }
  }

  return fallback;
}

function validateForm(form: TimeGridFormState): string | null {
  if (!form.name.trim()) {
    return "Podaj nazwe siatki czasowej.";
  }

  if (form.allowedDays.length === 0) {
    return "Wybierz co najmniej jeden dzien.";
  }

  if (!form.preferredStartTime || !form.preferredEndTime) {
    return "Podaj preferowane godziny.";
  }

  if (form.preferredEndTime <= form.preferredStartTime) {
    return "Godzina konca musi byc pozniejsza niz godzina startu.";
  }

  if (Number(form.priority) < 0) {
    return "Priorytet nie moze byc ujemny.";
  }

  return null;
}

function dayLabel(value: string): string {
  return dayOptions.find((day) => day.value === value)?.short ?? value;
}

function dayFullLabel(value: string): string {
  return dayOptions.find((day) => day.value === value)?.label ?? value;
}

interface ScheduleTimeGridViewProps {
  onTimeGridsChanged?: () => Promise<void> | void;
}

export default function ScheduleTimeGridView({ onTimeGridsChanged }: ScheduleTimeGridViewProps) {
  const [items, setItems] = useState<TimeGrid[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<TimeGridFormState>(emptyFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [courseDeliveryForms, setCourseDeliveryForms] = useState<CourseDeliveryForm[]>([]);
  const [deliveryModes, setDeliveryModes] = useState<DeliveryMode[]>([]);
  const [scheduleWeekTypes, setScheduleWeekTypes] = useState<ScheduleWeekType[]>([]);
  const [openDeliveryFormList, setOpenDeliveryFormList] = useState<
    "preferred" | "allowed" | null
  >(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [rangeSemesterId, setRangeSemesterId] = useState("");
  const [semesterRanges, setSemesterRanges] = useState<TimeGridSemesterRangeDto[]>([]);
  const [rangesLoading, setRangesLoading] = useState(false);
  const [editingRangeId, setEditingRangeId] = useState<number | null>(null);
  const [rangeForm, setRangeForm] = useState({
    startDate: "",
    endDate: "",
    name: "",
    priority: "0",
    isActive: true,
  });

  const selectedGrid = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId]
  );

  const selectedDays = useMemo(
    () =>
      form.allowedDays
        .slice()
        .sort((left, right) => Number(left) - Number(right)),
    [form.allowedDays]
  );
  const preferredForms = useMemo(
    () => splitCsv(form.preferredCourseDeliveryForms),
    [form.preferredCourseDeliveryForms]
  );
  const allowedForms = useMemo(
    () => splitCsv(form.allowedCourseDeliveryForms),
    [form.allowedCourseDeliveryForms]
  );

  const load = async () => {
    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      const [gridData, formData, modeData, weekTypeData] = await Promise.all([
        timeGridApi.getAllTimeGrids(),
        courseDeliveryFormApi.getAllCourseDeliveryForms(),
        deliveryModeApi.getAllDeliveryModes(),
        scheduleWeekTypeApi.getAllScheduleWeekTypes(),
      ]);
      setItems(gridData);
      setCourseDeliveryForms(formData);
      setDeliveryModes(modeData);
      setScheduleWeekTypes(weekTypeData);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Nie udalo sie pobrac siatek czasowych."));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    void semesterApi.getAllSemesters().then(setSemesters).catch(() => {
      setSemesters([]);
    });
  }, []);

  useEffect(() => {
    if (!form.id || !rangeSemesterId) {
      setSemesterRanges([]);
      return;
    }

    const semesterNum = Number(rangeSemesterId);
    if (!Number.isFinite(semesterNum)) {
      return;
    }

    let cancelled = false;
    setRangesLoading(true);
    void timeGridApi
      .getTimeGridRanges(form.id, semesterNum)
      .then((list) => {
        if (!cancelled) {
          setSemesterRanges(list);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSemesterRanges([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setRangesLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [form.id, rangeSemesterId]);

  const resetRangeEditor = () => {
    setEditingRangeId(null);
    setRangeForm({
      startDate: "",
      endDate: "",
      name: "",
      priority: "0",
      isActive: true,
    });
  };

  const selectGrid = (grid: TimeGrid) => {
    setSelectedId(grid.id);
    setForm(toFormState(grid));
    setMessage("");
    setError("");
    setRangeSemesterId("");
    resetRangeEditor();
  };

  const startNew = () => {
    setSelectedId(null);
    setForm(emptyFormState);
    setMessage("");
    setError("");
    setRangeSemesterId("");
    resetRangeEditor();
  };

  const updateForm = <TField extends keyof TimeGridFormState>(
    field: TField,
    value: TimeGridFormState[TField]
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleDay = (value: string) => {
    setForm((current) => {
      const nextDays = current.allowedDays.includes(value)
        ? current.allowedDays.filter((day) => day !== value)
        : [...current.allowedDays, value];
      return { ...current, allowedDays: nextDays };
    });
  };

  const toggleDeliveryFormValue = (
    field: "preferredCourseDeliveryForms" | "allowedCourseDeliveryForms",
    value: string
  ) => {
    setForm((current) => {
      const currentValues = splitCsv(current[field]);
      const nextValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];
      return { ...current, [field]: joinCsv(nextValues) };
    });
  };

  const save = async () => {
    const validation = validateForm(form);
    if (validation) {
      setMessage("");
      setError(validation);
      return;
    }

    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      const request = toRequest(form);
      const saved =
        form.id === null
          ? await timeGridApi.createTimeGrid(request)
          : await timeGridApi.updateTimeGrid({ ...request, id: form.id });

      setItems((current) => {
        if (form.id === null) {
          return [saved, ...current].sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name));
        }
        return current.map((item) => (item.id === saved.id ? saved : item));
      });
      setSelectedId(saved.id);
      setForm(toFormState(saved));
      setMessage("Zapisano siatke czasowa.");
      await onTimeGridsChanged?.();
    } catch (saveError) {
      setMessage("");
      setError(getErrorMessage(saveError, "Nie udalo sie zapisac siatki czasowej."));
    } finally {
      setIsLoading(false);
    }
  };

  const remove = async () => {
    if (form.id === null) {
      startNew();
      return;
    }

    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      await timeGridApi.deleteTimeGrid(form.id);
      setItems((current) => current.filter((item) => item.id !== form.id));
      startNew();
      setMessage("Usunieto siatke czasowa.");
      await onTimeGridsChanged?.();
    } catch (deleteError) {
      setMessage("");
      setError(getErrorMessage(deleteError, "Nie udalo sie usunac siatki czasowej."));
    } finally {
      setIsLoading(false);
    }
  };

  const toDateInputValue = (value: string) => (value ? value.slice(0, 10) : "");

  const beginEditRange = (range: TimeGridSemesterRangeDto) => {
    setEditingRangeId(range.id);
    setRangeForm({
      startDate: toDateInputValue(range.startDate),
      endDate: toDateInputValue(range.endDate),
      name: range.name ?? "",
      priority: String(range.priority),
      isActive: range.isActive,
    });
  };

  const saveSemesterRange = async () => {
    if (!form.id || !rangeSemesterId) {
      setError("Wybierz semestr i zapisana siatke.");
      setMessage("");
      return;
    }

    if (!rangeForm.startDate || !rangeForm.endDate) {
      setError("Uzupelnij date poczatku i konca zakresu.");
      setMessage("");
      return;
    }

    if (rangeForm.startDate > rangeForm.endDate) {
      setError("Data konca nie moze byc wczesniejsza od poczatku.");
      setMessage("");
      return;
    }

    const semesterNum = Number(rangeSemesterId);
    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      const payload = {
        timeGridId: form.id,
        semesterId: semesterNum,
        startDate: rangeForm.startDate,
        endDate: rangeForm.endDate,
        name: rangeForm.name.trim() ? rangeForm.name.trim() : null,
        priority: Number(rangeForm.priority) || 0,
        isActive: rangeForm.isActive,
      };

      if (editingRangeId !== null) {
        await timeGridApi.updateTimeGridRange({ ...payload, id: editingRangeId });
        setMessage("Zaktualizowano zakres w semestrze.");
      } else {
        await timeGridApi.createTimeGridRange(payload);
        setMessage("Dodano zakres w semestrze.");
      }

      resetRangeEditor();
      const list = await timeGridApi.getTimeGridRanges(form.id, semesterNum);
      setSemesterRanges(list);
      await onTimeGridsChanged?.();
    } catch (rangeError) {
      setMessage("");
      setError(getErrorMessage(rangeError, "Nie udalo sie zapisac zakresu."));
    } finally {
      setIsLoading(false);
    }
  };

  const deleteSemesterRange = async (rangeId: number) => {
    if (!window.confirm("Usunac ten zakres z semestru?")) {
      return;
    }

    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      await timeGridApi.deleteTimeGridRange(rangeId);
      setMessage("Usunieto zakres.");
      if (editingRangeId === rangeId) {
        resetRangeEditor();
      }
      if (form.id && rangeSemesterId) {
        const list = await timeGridApi.getTimeGridRanges(form.id, Number(rangeSemesterId));
        setSemesterRanges(list);
      }
      await onTimeGridsChanged?.();
    } catch (rangeError) {
      setMessage("");
      setError(getErrorMessage(rangeError, "Nie udalo sie usunac zakresu."));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AdminFeedbackContext.Provider value={{ errorMessage: error, successMessage: message }}>
      <div className="time-grid-workspace">
        <FormStatusMessage />
        <div className="time-grid-list-panel">
        <div className="time-grid-panel-header">
          <div>
            <h3>Siatki czasowe</h3>
            <span>{items.length} rekordow</span>
          </div>
          <Button disabled={isLoading} onClick={startNew} type="button" variant="secondary">
            Dodaj
          </Button>
        </div>

        {isLoading && items.length === 0 ? <div className="empty-box">Ladowanie siatek...</div> : null}
        {!isLoading && items.length === 0 ? <div className="empty-box">Brak siatek czasowych.</div> : null}

        <div className="time-grid-list">
          {items.map((item) => (
            <button
              className={`time-grid-list-item${selectedId === item.id ? " is-selected" : ""}`}
              key={item.id}
              onClick={() => selectGrid(item)}
              type="button"
            >
              <span>
                <strong>{item.name}</strong>
                <small>
                  {splitCsv(item.allowedDays).map(dayLabel).join(", ") || "brak dni"} | {item.preferredStartTime}-{item.preferredEndTime}
                </small>
              </span>
              <em>{item.isActive ? "Aktywna" : "Nieaktywna"}</em>
            </button>
          ))}
        </div>
      </div>

        <div className="time-grid-editor-panel">
          <div className="details-form">
          <Input
            id="timeGridName"
            label="Nazwa"
            onValueChange={(value) => updateForm("name", value)}
            value={form.name}
          />

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="timeGridWeekType">Typ tygodnia</label>
              <select
                id="timeGridWeekType"
                onChange={(event) => updateForm("weekType", event.target.value)}
                value={form.weekType}
              >
                <option value="">-- wybierz typ tygodnia --</option>
                {scheduleWeekTypes.map((weekType) => (
                  <option key={weekType.id} value={weekType.name}>
                    {weekType.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="timeGridAudience">Grupa odbiorcow</label>
              <select
                id="timeGridAudience"
                onChange={(event) => updateForm("audienceGroup", event.target.value)}
                value={form.audienceGroup}
              >
                <option value="">-- wybierz tryb realizacji --</option>
                {deliveryModes.map((mode) => (
                  <option key={mode.id} value={mode.name}>
                    {mode.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <span>Dozwolone dni</span>
            <div className="time-grid-day-picker">
              {dayOptions.map((day) => (
                <label
                  className={`time-grid-day-option${form.allowedDays.includes(day.value) ? " is-selected" : ""}`}
                  key={day.value}
                >
                  <input
                    checked={form.allowedDays.includes(day.value)}
                    onChange={() => toggleDay(day.value)}
                    type="checkbox"
                  />
                  <span>{day.short}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-grid-2">
            <Input
              id="timeGridStart"
              label="Preferowany start"
              onValueChange={(value) => updateForm("preferredStartTime", value)}
              type="time"
              value={form.preferredStartTime}
            />
            <Input
              id="timeGridEnd"
              label="Preferowany koniec"
              onValueChange={(value) => updateForm("preferredEndTime", value)}
              type="time"
              value={form.preferredEndTime}
            />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <span>Preferowane rodzaje zajec</span>
              <div className="time-grid-dropdown">
                <button
                  aria-expanded={openDeliveryFormList === "preferred"}
                  className="time-grid-dropdown-trigger"
                  onClick={() =>
                    setOpenDeliveryFormList((current) =>
                      current === "preferred" ? null : "preferred"
                    )
                  }
                  type="button"
                >
                  <span>
                    {preferredForms.length === 0
                      ? "Wybierz rodzaje zajec"
                      : `Wybrano: ${preferredForms.length}`}
                  </span>
                  <span aria-hidden="true">{openDeliveryFormList === "preferred" ? "^" : "v"}</span>
                </button>
                {openDeliveryFormList === "preferred" ? (
                  <div
                    aria-multiselectable="true"
                    className="time-grid-dropdown-list"
                    role="listbox"
                  >
                    {courseDeliveryForms.map((deliveryForm) => {
                      const isSelected = preferredForms.includes(deliveryForm.name);
                      return (
                        <button
                          aria-selected={isSelected}
                          className={`time-grid-dropdown-option${isSelected ? " is-selected" : ""}`}
                          key={deliveryForm.id}
                          onClick={() =>
                            toggleDeliveryFormValue(
                              "preferredCourseDeliveryForms",
                              deliveryForm.name
                            )
                          }
                          role="option"
                          type="button"
                        >
                          <span>{deliveryForm.name}</span>
                          <strong>{isSelected ? "Wybrane" : "Dodaj"}</strong>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
              <div className="time-grid-selected-values">
                {preferredForms.length === 0 ? (
                  <span className="time-grid-selected-empty">Brak wybranych pozycji</span>
                ) : (
                  preferredForms.map((deliveryForm) => (
                    <span className="time-grid-selected-chip" key={deliveryForm}>
                      {deliveryForm}
                    </span>
                  ))
                )}
              </div>
            </div>
            <div className="field">
              <span>Dozwolone rodzaje zajec</span>
              <div className="time-grid-dropdown">
                <button
                  aria-expanded={openDeliveryFormList === "allowed"}
                  className="time-grid-dropdown-trigger"
                  onClick={() =>
                    setOpenDeliveryFormList((current) =>
                      current === "allowed" ? null : "allowed"
                    )
                  }
                  type="button"
                >
                  <span>
                    {allowedForms.length === 0
                      ? "Wybierz rodzaje zajec"
                      : `Wybrano: ${allowedForms.length}`}
                  </span>
                  <span aria-hidden="true">{openDeliveryFormList === "allowed" ? "^" : "v"}</span>
                </button>
                {openDeliveryFormList === "allowed" ? (
                  <div
                    aria-multiselectable="true"
                    className="time-grid-dropdown-list"
                    role="listbox"
                  >
                    {courseDeliveryForms.map((deliveryForm) => {
                      const isSelected = allowedForms.includes(deliveryForm.name);
                      return (
                        <button
                          aria-selected={isSelected}
                          className={`time-grid-dropdown-option${isSelected ? " is-selected" : ""}`}
                          key={deliveryForm.id}
                          onClick={() =>
                            toggleDeliveryFormValue(
                              "allowedCourseDeliveryForms",
                              deliveryForm.name
                            )
                          }
                          role="option"
                          type="button"
                        >
                          <span>{deliveryForm.name}</span>
                          <strong>{isSelected ? "Wybrane" : "Dodaj"}</strong>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
              <div className="time-grid-selected-values">
                {allowedForms.length === 0 ? (
                  <span className="time-grid-selected-empty">Brak wybranych pozycji</span>
                ) : (
                  allowedForms.map((deliveryForm) => (
                    <span className="time-grid-selected-chip" key={deliveryForm}>
                      {deliveryForm}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="form-grid-2">
            <Input
              id="timeGridPriority"
              label="Priorytet uzycia"
              min={0}
              onValueChange={(value) => updateForm("priority", value)}
              type="number"
              value={form.priority}
            />
            <label className="checkbox-field time-grid-active-field">
              <input
                checked={form.isActive}
                onChange={(event) => updateForm("isActive", event.target.checked)}
                type="checkbox"
              />
              <span>Aktywna</span>
            </label>
          </div>

          <div className="time-grid-preview">
            <div className="time-grid-preview-header">
              <strong>Podglad siatki</strong>
              <span>{selectedGrid ? selectedGrid.name : "Nowa siatka"}</span>
            </div>
            <div className="time-grid-preview-scroll">
              <div className="time-grid-preview-columns">
                {selectedDays.length === 0 ? (
                  <div className="empty-box">Wybierz dni, aby zobaczyc kolumny siatki.</div>
                ) : (
                  selectedDays.map((day) => (
                    <div className="time-grid-preview-column" key={day}>
                      <div className="time-grid-preview-day">{dayFullLabel(day)}</div>
                      <div className="time-grid-preview-slot">
                        <strong>{form.preferredStartTime} - {form.preferredEndTime}</strong>
                        <span>
                          Preferowane: {form.preferredCourseDeliveryForms || "nieuzupelnione"}
                        </span>
                        <span>
                          Dozwolone: {form.allowedCourseDeliveryForms || "nieuzupelnione"}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {form.id ? (
            <Panel title="Zakresy w semestrach">
              <p className="time-grid-ranges-hint">
                Okresl, kiedy ta siatka obowiazuje w wybranym semestrze (np. tygodnie wykladowe i cwiczeniowe).
              </p>
              <div className="field">
                <label htmlFor="rangeSemester">Semestr</label>
                <select
                  id="rangeSemester"
                  onChange={(event) => {
                    setRangeSemesterId(event.target.value);
                    resetRangeEditor();
                  }}
                  style={{ maxWidth: 420, width: "100%" }}
                  value={rangeSemesterId}
                >
                  <option value="">(wybierz semestr)</option>
                  {semesters.map((semester) => (
                    <option key={semester.id} value={String(semester.id)}>
                      {semester.name}
                    </option>
                  ))}
                </select>
              </div>

              {rangeSemesterId ? (
                <div className="time-grid-ranges-section">
                  {rangesLoading ? (
                    <div className="empty-box">Ladowanie zakresow...</div>
                  ) : (
                    <table className="time-grid-ranges-table">
                      <thead>
                        <tr>
                          <th>Od</th>
                          <th>Do</th>
                          <th>Nazwa</th>
                          <th>Priorytet</th>
                          <th>Aktywny</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {semesterRanges.length === 0 ? (
                          <tr>
                            <td colSpan={6}>
                              Brak zakresow dla tej siatki w wybranym semestrze.
                            </td>
                          </tr>
                        ) : (
                          semesterRanges.map((range) => (
                            <tr key={range.id}>
                              <td>{toDateInputValue(range.startDate)}</td>
                              <td>{toDateInputValue(range.endDate)}</td>
                              <td>{range.name || "—"}</td>
                              <td>{range.priority}</td>
                              <td>{range.isActive ? "Tak" : "Nie"}</td>
                              <td>
                                <Button
                                  disabled={isLoading}
                                  onClick={() => beginEditRange(range)}
                                  type="button"
                                  variant="secondary"
                                >
                                  Edytuj
                                </Button>{" "}
                                <Button
                                  disabled={isLoading}
                                  onClick={() => void deleteSemesterRange(range.id)}
                                  type="button"
                                  variant="danger"
                                >
                                  Usun
                                </Button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  )}

                  <div className="form-grid-2" style={{ marginTop: 16 }}>
                    <Input
                      id="rangeStart"
                      label="Data poczatku"
                      onValueChange={(value) => setRangeForm((current) => ({ ...current, startDate: value }))}
                      type="date"
                      value={rangeForm.startDate}
                    />
                    <Input
                      id="rangeEnd"
                      label="Data konca"
                      onValueChange={(value) => setRangeForm((current) => ({ ...current, endDate: value }))}
                      type="date"
                      value={rangeForm.endDate}
                    />
                  </div>
                  <div className="field">
                    <Input
                      id="rangeName"
                      label="Nazwa (opcjonalnie)"
                      onValueChange={(value) => setRangeForm((current) => ({ ...current, name: value }))}
                      value={rangeForm.name}
                    />
                  </div>
                  <div className="form-grid-2">
                    <Input
                      id="rangePriority"
                      label="Priorytet"
                      min={0}
                      onValueChange={(value) => setRangeForm((current) => ({ ...current, priority: value }))}
                      type="number"
                      value={rangeForm.priority}
                    />
                    <label className="checkbox-field time-grid-active-field">
                      <input
                        checked={rangeForm.isActive}
                        onChange={(event) =>
                          setRangeForm((current) => ({ ...current, isActive: event.target.checked }))
                        }
                        type="checkbox"
                      />
                      <span>Aktywny zakres</span>
                    </label>
                  </div>
                  <div className="editor-footer-actions" style={{ marginTop: 12 }}>
                    <Button
                      disabled={isLoading}
                      onClick={() => void saveSemesterRange()}
                      type="button"
                      variant="primary"
                    >
                      {editingRangeId !== null ? "Zapisz zmiany zakresu" : "Dodaj zakres"}
                    </Button>
                    {editingRangeId !== null ? (
                      <Button
                        disabled={isLoading}
                        onClick={() => resetRangeEditor()}
                        type="button"
                        variant="secondary"
                      >
                        Anuluj edycje zakresu
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </Panel>
          ) : (
            <p className="time-grid-ranges-hint">
              Zapisz nowa siatke, aby moc dodawac zakresy obowiazywania w semestrach.
            </p>
          )}

          <div className="editor-footer-actions">
            <Button disabled={isLoading} onClick={() => void save()} type="button" variant="primary">
              Zapisz
            </Button>
            <Button disabled={isLoading} onClick={startNew} type="button" variant="secondary">
              Wyczysc
            </Button>
            <Button disabled={isLoading} onClick={() => void remove()} type="button" variant="danger">
              Usun
            </Button>
          </div>
          </div>
        </div>
      </div>
    </AdminFeedbackContext.Provider>
  );
}
