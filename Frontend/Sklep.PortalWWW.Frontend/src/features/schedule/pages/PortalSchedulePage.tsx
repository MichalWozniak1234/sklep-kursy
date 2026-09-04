import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isAxiosError } from "axios";
import Button from "@/components/ui/Button";
import { portalScheduleApi } from "../api/portalScheduleApi";
import PortalScheduleFilterPickerModal from "../components/PortalScheduleFilterPickerModal";
import type {
  PortalScheduleFilterKind,
  PortalScheduleFilterOption,
  PortalScheduleMeetingItem,
  PortalScheduleScope,
  PortalScheduleSemester,
} from "../types/portalSchedule";

type ScheduleSourceKind = "Student" | "Employee";
type ScheduleStatusFilter = "all" | "scheduled" | "rescheduled" | "completed" | "cancelled";

interface PortalSchedulePageProps {
  defaultScope: ScheduleSourceKind;
}

const DAY_NAMES = [
  "Niedziela",
  "Poniedziałek",
  "Wtorek",
  "Środa",
  "Czwartek",
  "Piątek",
  "Sobota",
];

function startOfWeek(value: Date): Date {
  const date = new Date(value);
  const day = date.getDay();
  const offset = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + offset);
  date.setHours(0, 0, 0, 0);
  return date;
}

function addDays(value: Date, days: number): Date {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return date;
}

function dateKey(value: Date): string {
  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

function normalizeWeekStart(value: Date): Date {
  const next = new Date(value);
  next.setHours(0, 0, 0, 0);
  return startOfWeek(next);
}

/** Startowy tydzień — zawsze bieżący (nawet poza datami semestru / w luce między semestrami). */
function initialWeekForSemester(_semester?: PortalScheduleSemester | null): Date {
  return normalizeWeekStart(new Date());
}

/** Semestr na dziś; w luce — ostatnio rozpoczęty (właśnie zakończony). */
function resolveDefaultSemesterId(semesters: PortalScheduleSemester[]): number | null {
  if (semesters.length === 0) {
    return null;
  }

  const now = Date.now();
  const started = semesters.filter((s) => new Date(s.startDate).getTime() <= now);
  const current = [...started]
    .filter((s) => new Date(s.endDate).getTime() >= now)
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0];
  if (current) {
    return current.id;
  }

  const lastStarted = [...started].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  )[0];
  if (lastStarted) {
    return lastStarted.id;
  }

  const earliest = [...semesters].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  )[0];
  return earliest?.id ?? null;
}

function formatWeekRange(start: Date): string {
  const end = addDays(start, 6);
  const formatter = new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  return `${formatter.format(start)} - ${formatter.format(end)}`;
}

function formatDayLabel(date: Date): string {
  const weekday = new Intl.DateTimeFormat("pl-PL", { weekday: "long" }).format(date);
  const dayLabel = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${dayLabel}, ${day}.${month}`;
}

function formatTimeRange(startAt: string, endAt: string): string {
  const formatter = new Intl.DateTimeFormat("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${formatter.format(new Date(startAt))} - ${formatter.format(new Date(endAt))}`;
}

function formatSemesterLabel(semester: PortalScheduleSemester): string {
  const trimmed = semester.name.trim();
  if (trimmed) {
    return trimmed;
  }

  const typeLabel = semester.type === 1 ? "letni" : "zimowy";
  return `${typeLabel} ${semester.academicYearStart}/${semester.academicYearEnd}`;
}

function getStatusClass(status: number): string {
  if (status === 1) {
    return "is-cancelled";
  }

  if (status === 3) {
    return "is-rescheduled";
  }

  if (status === 2) {
    return "is-completed";
  }

  return "is-scheduled";
}

function getStatusFilter(status: number): ScheduleStatusFilter {
  if (status === 1) {
    return "cancelled";
  }

  if (status === 2) {
    return "completed";
  }

  if (status === 3) {
    return "rescheduled";
  }

  return "scheduled";
}

function groupItemsByDay(items: PortalScheduleMeetingItem[], weekStart: Date) {
  const groups = new Map<string, PortalScheduleMeetingItem[]>();
  for (let index = 0; index < 7; index += 1) {
    const day = addDays(weekStart, index);
    groups.set(dateKey(day), []);
  }

  for (const item of items) {
    const key = dateKey(new Date(item.startAt));
    const list = groups.get(key);
    if (list) {
      list.push(item);
    }
  }

  for (const list of groups.values()) {
    list.sort((left, right) => new Date(left.startAt).getTime() - new Date(right.startAt).getTime());
  }

  return groups;
}

function matchesStatusFilter(item: PortalScheduleMeetingItem, filter: ScheduleStatusFilter): boolean {
  if (filter === "all") {
    return true;
  }

  return getStatusFilter(item.status) === filter;
}

export default function PortalSchedulePage({ defaultScope }: PortalSchedulePageProps) {
  const [semesters, setSemesters] = useState<PortalScheduleSemester[]>([]);
  const [semesterId, setSemesterId] = useState<number | null>(null);
  const [isSemesterMenuOpen, setIsSemesterMenuOpen] = useState(false);
  const semesterMenuRef = useRef<HTMLDivElement>(null);

  const [scope, setScope] = useState<PortalScheduleScope>("my");
  const [selectedLecturer, setSelectedLecturer] = useState<PortalScheduleFilterOption | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<PortalScheduleFilterOption | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<PortalScheduleFilterOption | null>(null);
  const [pickerKind, setPickerKind] = useState<PortalScheduleFilterKind | null>(null);

  const [semesterItems, setSemesterItems] = useState<PortalScheduleMeetingItem[]>([]);
  const [weekStart, setWeekStart] = useState(() => normalizeWeekStart(new Date()));
  // const [statusFilter, setStatusFilter] = useState<ScheduleStatusFilter>("all");
  const statusFilter: ScheduleStatusFilter = "all";
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedSemester = useMemo(
    () => semesters.find((semester) => semester.id === semesterId) ?? null,
    [semesterId, semesters],
  );

  const handleBackToHome = useCallback(() => {
    window.location.hash = "#home";
  }, []);

  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (semesterMenuRef.current && !semesterMenuRef.current.contains(event.target as Node)) {
        setIsSemesterMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", onDocumentClick);
    return () => document.removeEventListener("mousedown", onDocumentClick);
  }, []);

  useEffect(() => {
    let cancelled = false;

    void portalScheduleApi
      .getSemesters()
      .then((data) => {
        if (cancelled) {
          return;
        }

        setSemesters(data.semesters);
        const nextId = data.defaultSemesterId ?? resolveDefaultSemesterId(data.semesters);
        setSemesterId(nextId);

        const semester = data.semesters.find((item) => item.id === nextId) ?? null;
        setWeekStart(initialWeekForSemester(semester));
      })
      .catch(() => {
        if (!cancelled) {
          setError("Nie udało się pobrać listy semestrów.");
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const hasScopeTarget =
    scope === "my" ||
    (scope === "lecturer" && selectedLecturer != null) ||
    (scope === "group" && selectedGroup != null) ||
    (scope === "room" && selectedRoom != null);

  useEffect(() => {
    if (!semesterId) {
      return;
    }

    // Bez konkretnego wykładowcy/grupy/sali nie pokazujemy „mojego” planu.
    if (!hasScopeTarget) {
      setSemesterItems([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    void portalScheduleApi
      .getRange({
        semesterId,
        scope,
        lecturerId: scope === "lecturer" ? selectedLecturer?.id : undefined,
        studentGroupId: scope === "group" ? selectedGroup?.id : undefined,
        roomId: scope === "room" ? selectedRoom?.id : undefined,
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setSemesterItems(data.items);
      })
      .catch((loadError) => {
        if (cancelled) {
          return;
        }

        setSemesterItems([]);
        if (isAxiosError(loadError) && loadError.response?.status === 403) {
          setError("Nie masz dostępu do harmonogramu.");
        } else if (isAxiosError(loadError) && loadError.response?.data?.message) {
          setError(String(loadError.response.data.message));
        } else {
          setError("Nie udało się pobrać harmonogramu.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hasScopeTarget, scope, selectedGroup?.id, selectedLecturer?.id, selectedRoom?.id, semesterId]);

  useEffect(() => {
    if (semesterId == null) {
      return;
    }

    const semester = semesters.find((item) => item.id === semesterId) ?? null;
    setWeekStart(initialWeekForSemester(semester));
  }, [semesterId, semesters]);

  const weekItems = useMemo(() => {
    const weekEnd = addDays(weekStart, 7);
    return semesterItems.filter((item) => {
      const start = new Date(item.startAt);
      return start >= weekStart && start < weekEnd && matchesStatusFilter(item, statusFilter);
    });
  }, [semesterItems, statusFilter, weekStart]);

  const dayGroups = useMemo(() => groupItemsByDay(weekItems, weekStart), [weekItems, weekStart]);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );

  const goToPreviousWeek = () => {
    setWeekStart((value) => normalizeWeekStart(addDays(value, -7)));
  };

  const goToNextWeek = () => {
    setWeekStart((value) => normalizeWeekStart(addDays(value, 7)));
  };

  const selectMyScope = () => {
    setScope("my");
    setSelectedLecturer(null);
    setSelectedGroup(null);
    setSelectedRoom(null);
    setPickerKind(null);
  };

  const openPicker = (kind: PortalScheduleFilterKind) => {
    if (!semesterId) {
      return;
    }

    setPickerKind(kind);
  };

  const selectScopeOption = (nextScope: PortalScheduleScope) => {
    if (nextScope === "my") {
      selectMyScope();
      return;
    }

    if (nextScope === "lecturer") {
      setScope("lecturer");
      setSelectedGroup(null);
      setSelectedRoom(null);
      openPicker("lecturers");
      return;
    }

    if (nextScope === "group") {
      setScope("group");
      setSelectedLecturer(null);
      setSelectedRoom(null);
      openPicker("groups");
      return;
    }

    setScope("room");
    setSelectedLecturer(null);
    setSelectedGroup(null);
    openPicker("rooms");
  };

  const handlePickerSelect = (option: PortalScheduleFilterOption | null) => {
    if (!pickerKind) {
      return;
    }

    if (!option) {
      if (pickerKind === "lecturers") {
        setSelectedLecturer(null);
      } else if (pickerKind === "groups") {
        setSelectedGroup(null);
      } else {
        setSelectedRoom(null);
      }
      setPickerKind(null);
      return;
    }

    if (pickerKind === "lecturers") {
      setSelectedLecturer(option);
      setSelectedGroup(null);
      setSelectedRoom(null);
      setScope("lecturer");
    } else if (pickerKind === "groups") {
      setSelectedGroup(option);
      setSelectedLecturer(null);
      setSelectedRoom(null);
      setScope("group");
    } else {
      setSelectedRoom(option);
      setSelectedLecturer(null);
      setSelectedGroup(null);
      setScope("room");
    }

    setPickerKind(null);
  };

  const scopePickerKind: PortalScheduleFilterKind | null =
    scope === "lecturer" ? "lecturers" : scope === "group" ? "groups" : scope === "room" ? "rooms" : null;

  const scopeSelectionLabel =
    scope === "lecturer"
      ? selectedLecturer?.label
      : scope === "group"
        ? selectedGroup?.label
        : scope === "room"
          ? selectedRoom?.label
          : null;

  const scopeSelectionTitle =
    scope === "lecturer" ? "Wybierz wykładowcę" : scope === "group" ? "Wybierz grupę" : scope === "room" ? "Wybierz salę" : null;

  const scopeSelectionPlaceholder =
    scope === "lecturer"
      ? "Wybierz wykładowcę"
      : scope === "group"
        ? "Wybierz grupę"
        : scope === "room"
          ? "Wybierz salę"
          : "";

  // hasScopeTarget jest true dla "my"; !hasScopeTarget = czekamy na wybór wykładowcy/grupy/sali
  const waitingForSelection = !hasScopeTarget;

  return (
    <div className="page-layout portal-schedule-page">
      <div className="page-layout-header portal-schedule-page__header">
        <button className="portal-schedule-page__back" onClick={handleBackToHome} type="button">
          <i className="bi bi-arrow-left" aria-hidden="true" />
          <span>Powrót</span>
        </button>

        <div className="portal-schedule-page__actions" ref={semesterMenuRef}>
          <div className="portal-schedule-semester-picker">
            <button
              className="portal-schedule-semester-picker__trigger"
              disabled={semesters.length === 0}
              onClick={() => setIsSemesterMenuOpen((open) => !open)}
              type="button"
            >
              <i className="bi bi-calendar3" aria-hidden="true" />
              <span className="portal-schedule-semester-picker__value">
                {selectedSemester ? formatSemesterLabel(selectedSemester) : "Semestr"}
              </span>
              <i className={`bi ${isSemesterMenuOpen ? "bi-chevron-up" : "bi-chevron-down"}`} aria-hidden="true" />
            </button>

            {isSemesterMenuOpen ? (
              <ul className="portal-schedule-semester-picker__menu" role="listbox">
                {semesters.map((semester) => (
                  <li key={semester.id}>
                    <button
                      className={semester.id === semesterId ? "is-selected" : undefined}
                      onClick={() => {
                        setSemesterId(semester.id);
                        setIsSemesterMenuOpen(false);
                        setWeekStart(initialWeekForSemester(semester));
                      }}
                      type="button"
                    >
                      <span>{formatSemesterLabel(semester)}</span>
                      {semester.isCurrent ? <i className="bi bi-check2" aria-hidden="true" /> : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      <section className="portal-schedule-filters portal-schedule-filters--screen">
        <div className="portal-schedule-filters__content">
          <div className="portal-schedule-scope">
            <p className="portal-schedule-scope__title">Sprawdź harmonogram</p>

            <div className="portal-schedule-scope__options" role="radiogroup" aria-label="Zakres harmonogramu">
              {(
                [
                  ["my", "Mój"],
                  ["lecturer", "Wykładowcy"],
                  ["group", "Grupy"],
                  ["room", "Sale"],
                ] as const
              ).map(([value, label]) => {
                const isActive = scope === value;
                return (
                  <button
                    key={value}
                    aria-checked={isActive}
                    className={`portal-schedule-scope__option${isActive ? " is-active" : ""}`}
                    onClick={() => selectScopeOption(value)}
                    role="radio"
                    type="button"
                  >
                    <span className="portal-schedule-scope__radio" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {scopePickerKind && scopeSelectionTitle ? (
              <div className="portal-schedule-scope__picker">
                <label className="portal-schedule-scope__picker-label" htmlFor="portal-schedule-scope-select">
                  {scopeSelectionTitle}
                </label>
                <button
                  className={`portal-schedule-scope__select${scopeSelectionLabel ? " has-value" : ""}`}
                  id="portal-schedule-scope-select"
                  onClick={() => openPicker(scopePickerKind)}
                  type="button"
                >
                  <span>{scopeSelectionLabel ?? scopeSelectionPlaceholder}</span>
                  <i className="bi bi-chevron-down" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>

          {/* Status — na razie wyłączone
          <div className="portal-schedule-filters__row portal-schedule-filters__row--status">
            {(
              [
                ["all", "Wszystkie"],
                ["scheduled", "Zaplanowane"],
                ["completed", "Zakończone"],
                ["rescheduled", "Przełożone"],
                ["cancelled", "Odwołane"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                className={`portal-schedule-chip${statusFilter === value ? " is-active" : ""}`}
                onClick={() => setStatusFilter(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          */}

          <div className="portal-schedule-filters__summary">
            {waitingForSelection
              ? `Wybierz ${scope === "lecturer" ? "wykładowcę" : scope === "group" ? "grupę" : "salę"}, aby zobaczyć harmonogram.`
              : isLoading
                ? "Ładowanie semestru…"
                : weekItems.length > 0
                  ? `${weekItems.length} spotkań w tym tygodniu (${semesterItems.length} w semestrze)`
                  : "Brak zajęć w tym tygodniu dla wybranych filtrów"}
          </div>
        </div>
      </section>

      {!isLoading && !error && !waitingForSelection ? (
        <div className="portal-schedule-weekbar">
          <Button
            aria-label="Poprzedni tydzień"
            className="portal-schedule-weekbar__nav"
            onClick={goToPreviousWeek}
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </Button>

          <div className="portal-schedule-weekbar__title">Tydzień: {formatWeekRange(weekStart)}</div>

          <Button aria-label="Następny tydzień" className="portal-schedule-weekbar__nav" onClick={goToNextWeek}>
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {waitingForSelection ? (
        <div className="portal-schedule-empty-prompt">
          <i className="bi bi-funnel" aria-hidden="true" />
          <p>{scopeSelectionTitle}</p>
          <button
            className="portal-schedule-empty-prompt__action"
            onClick={() => scopePickerKind && openPicker(scopePickerKind)}
            type="button"
          >
            Otwórz listę
          </button>
        </div>
      ) : isLoading ? (
        <div className="portal-schedule-page__loading">
          <div className="portal-schedule-skeleton">
            {weekDays.map((day) => (
              <div className="portal-schedule-skeleton__column" key={dateKey(day)}>
                <div className="portal-schedule-skeleton__day" />
                <div className="portal-schedule-skeleton__card" />
                <div className="portal-schedule-skeleton__card" />
              </div>
            ))}
          </div>
        </div>
      ) : !error ? (
        <div className="portal-schedule-grid-wrap">
          <div className="portal-schedule-grid">
            {weekDays.map((day) => {
              const key = dateKey(day);
              const items = dayGroups.get(key) ?? [];
              const isToday = key === dateKey(new Date());

              return (
                <section className={`portal-schedule-day${isToday ? " is-today" : ""}`} key={key}>
                  <header
                    className={`portal-schedule-day__header ${
                      isToday
                        ? "portal-schedule-day__header--accent-pink"
                        : "portal-schedule-day__header--accent-blue"
                    }`}
                  >
                    <span className="portal-schedule-day__name">{DAY_NAMES[day.getDay()]}</span>
                    <span className="portal-schedule-day__date">{formatDayLabel(day)}</span>
                  </header>

                  <div className="portal-schedule-day__body">
                    {items.map((item) => (
                      <article className={`portal-schedule-card ${getStatusClass(item.status)}`} key={item.id}>
                        <div className="portal-schedule-card__time-row">
                          <div className="portal-schedule-card__time">
                            {formatTimeRange(item.startAt, item.endAt)}
                          </div>
                          <div className={`portal-schedule-card__status ${getStatusClass(item.status)}`}>
                            {item.statusLabel}
                          </div>
                        </div>
                        <div className="portal-schedule-card__title">
                          <strong>{item.courseTitle || "Kurs"}</strong>
                          <span>
                            {item.courseCode || " "}
                            {item.courseDeliveryFormName ? ` · ${item.courseDeliveryFormName}` : ""}
                          </span>
                        </div>
                        <div className="portal-schedule-card__meta-grid">
                          <div className="portal-schedule-card__meta">
                            <i className="bi bi-geo-alt" aria-hidden="true" />
                            <span>{item.roomName || "—"}</span>
                          </div>
                          <div className="portal-schedule-card__meta">
                            <i className="bi bi-person-badge" aria-hidden="true" />
                            <span>{item.lecturerFullName || "—"}</span>
                          </div>
                        </div>
                        {item.topic ? <div className="portal-schedule-card__topic">{item.topic}</div> : null}
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="portal-schedule-error">
          <i className="bi bi-exclamation-triangle" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <p className="portal-schedule-page__footer">
        Dane ładują się dla wybranego semestru i filtrów. Zmiana tygodnia nie odpytuje API ponownie.
        {defaultScope ? ` Strefa: ${defaultScope === "Student" ? "student" : "pracownik"}.` : ""}
      </p>

      {pickerKind && semesterId ? (
        <PortalScheduleFilterPickerModal
          isOpen
          kind={pickerKind}
          semesterId={semesterId}
          selectedId={
            pickerKind === "lecturers"
              ? selectedLecturer?.id ?? null
              : pickerKind === "groups"
                ? selectedGroup?.id ?? null
                : selectedRoom?.id ?? null
          }
          title={
            pickerKind === "lecturers"
              ? "Wybierz wykładowcę"
              : pickerKind === "groups"
                ? "Wybierz grupę"
                : "Wybierz salę"
          }
          onClose={() => setPickerKind(null)}
          onSelect={handlePickerSelect}
        />
      ) : null}
    </div>
  );
}
