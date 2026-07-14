import { useCallback, useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import Button from "@/components/ui/Button";
import { portalScheduleApi } from "../api/portalScheduleApi";
import type { PortalScheduleMeetingItem, PortalScheduleWeekResponse } from "../types/portalSchedule";

type ScheduleSourceKind = "Student" | "Employee";
type ScheduleScopeFilter = "my" | "all" | ScheduleSourceKind;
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

function getDayAccentClass(dayIndex: number): string {
  return dayIndex === 1 ? "portal-schedule-day__header--accent-pink" : "portal-schedule-day__header--accent-blue";
}

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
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

function matchesSourceFilter(
  item: PortalScheduleMeetingItem,
  filter: ScheduleScopeFilter,
  defaultScope: ScheduleSourceKind,
): boolean {
  if (filter === "all" || filter === "my") {
    return true;
  }

  if (item.sourceKinds.length === 0) {
    return true;
  }

  return item.sourceKinds.includes(filter) || item.sourceKinds.includes(defaultScope);
}

function matchesSearch(item: PortalScheduleMeetingItem, query: string): boolean {
  if (!query.trim()) {
    return true;
  }

  const haystack = normalizeSearch(
    [
      item.courseTitle,
      item.courseCode,
      item.courseDeliveryFormName,
      item.roomName,
      item.lecturerFullName,
      item.topic,
    ]
      .filter(Boolean)
      .join(" "),
  );

  return haystack.includes(normalizeSearch(query));
}

export default function PortalSchedulePage({ defaultScope }: PortalSchedulePageProps) {
  const [weekStart, setWeekStart] = useState(() => normalizeWeekStart(new Date()));
  const [response, setResponse] = useState<PortalScheduleWeekResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scopeFilter, setScopeFilter] = useState<ScheduleScopeFilter>("my");
  const [statusFilter, setStatusFilter] = useState<ScheduleStatusFilter>("all");
  const [searchValue, setSearchValue] = useState("");
  const handleBackToHome = useCallback(() => {
    window.location.hash = "#home";
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadWeek() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await portalScheduleApi.getMyWeek(weekStart.toISOString());
        if (!cancelled) {
          setResponse(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setResponse(null);
          if (isAxiosError(loadError) && loadError.response?.status === 403) {
            setError("Nie masz dostępu do harmonogramu.");
          } else {
            setError("Nie udało się pobrać harmonogramu.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadWeek();

    return () => {
      cancelled = true;
    };
  }, [weekStart]);

  const dayGroups = useMemo(
    () => {
      const visibleItems = (response?.items ?? []).filter(
        (item) =>
          matchesSourceFilter(item, scopeFilter, defaultScope) &&
          matchesStatusFilter(item, statusFilter) &&
          matchesSearch(item, searchValue),
      );

      return groupItemsByDay(visibleItems, weekStart);
    },
    [defaultScope, response?.items, scopeFilter, searchValue, statusFilter, weekStart],
  );

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );

  const visibleItems = useMemo(
    () =>
      (response?.items ?? []).filter(
        (item) =>
          matchesSourceFilter(item, scopeFilter, defaultScope) &&
          matchesStatusFilter(item, statusFilter) &&
          matchesSearch(item, searchValue),
      ),
    [defaultScope, response?.items, scopeFilter, searchValue, statusFilter],
  );

  const hasItems = visibleItems.length > 0;
  const goToPreviousWeek = () => setWeekStart((value) => addDays(value, -7));
  const goToNextWeek = () => setWeekStart((value) => addDays(value, 7));
  const showEmployeeScope = (response?.items ?? []).some((item) => item.sourceKinds.includes("Employee"));
  const showStudentScope = (response?.items ?? []).some((item) => item.sourceKinds.includes("Student"));
  const isFiltered = scopeFilter !== "my" || statusFilter !== "all" || searchValue.trim().length > 0;

  return (
    <div className="page-layout portal-schedule-page">
      <div className="page-layout-header portal-schedule-page__header">
        <button className="portal-schedule-page__back" onClick={handleBackToHome} type="button">
          <i className="bi bi-arrow-left" aria-hidden="true" />
          <span>Powrót</span>
        </button>

        <div className="portal-schedule-page__actions">
          <button className="portal-schedule-weekbar__action" type="button" disabled>
            <i className="bi bi-list-task" aria-hidden="true" />
            <span>Organizacja roku</span>
          </button>
        </div>
      </div>

      {isLoading ? (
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
      ) : null}

      {!isLoading && !error ? (
        <section className="portal-schedule-filters portal-schedule-filters--screen">
          <div className="portal-schedule-filters__bar">
            <button className="portal-schedule-filters__bar-toggle" type="button">
              <i className="bi bi-chevron-down" aria-hidden="true" />
              <span>Szukaj</span>
            </button>

            <button className="portal-schedule-filters__bar-action" type="button">
              <i className="bi bi-filetype-pdf" aria-hidden="true" />
              <span>PDF</span>
            </button>
          </div>

          <div className="portal-schedule-filters__content">
            <div className="portal-schedule-filters__row portal-schedule-filters__row--main">
              <div className="portal-schedule-segment" role="tablist" aria-label="Zakres harmonogramu">
                <button
                  className={`portal-schedule-segment__item${scopeFilter === "my" ? " is-active" : ""}`}
                  onClick={() => setScopeFilter("my")}
                  type="button"
                >
                  Mój
                </button>
                {showStudentScope ? (
                  <button
                    className={`portal-schedule-segment__item${
                      scopeFilter === "Student" ? " is-active" : ""
                    }`}
                    onClick={() => setScopeFilter("Student")}
                    type="button"
                  >
                    Student
                  </button>
                ) : null}
                {showEmployeeScope ? (
                  <button
                    className={`portal-schedule-segment__item${
                      scopeFilter === "Employee" ? " is-active" : ""
                    }`}
                    onClick={() => setScopeFilter("Employee")}
                    type="button"
                  >
                    Pracownik
                  </button>
                ) : null}
                <button
                  className={`portal-schedule-segment__item${scopeFilter === "all" ? " is-active" : ""}`}
                  onClick={() => setScopeFilter("all")}
                  type="button"
                >
                  Wszystkie
                </button>
              </div>

              <label className="portal-schedule-search">
                <i className="bi bi-search" aria-hidden="true" />
                <input
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder="Szukaj kursu, sali, prowadzącego"
                  type="search"
                  value={searchValue}
                />
              </label>
            </div>

            <div className="portal-schedule-filters__row portal-schedule-filters__row--status">
              <button
                className={`portal-schedule-chip${statusFilter === "all" ? " is-active" : ""}`}
                onClick={() => setStatusFilter("all")}
                type="button"
              >
                Wszystkie statusy
              </button>
              <button
                className={`portal-schedule-chip${statusFilter === "scheduled" ? " is-active" : ""}`}
                onClick={() => setStatusFilter("scheduled")}
                type="button"
              >
                Zaplanowane
              </button>
              <button
                className={`portal-schedule-chip${statusFilter === "completed" ? " is-active" : ""}`}
                onClick={() => setStatusFilter("completed")}
                type="button"
              >
                Zakończone
              </button>
              <button
                className={`portal-schedule-chip${statusFilter === "rescheduled" ? " is-active" : ""}`}
                onClick={() => setStatusFilter("rescheduled")}
                type="button"
              >
                Przełożone
              </button>
              <button
                className={`portal-schedule-chip${statusFilter === "cancelled" ? " is-active" : ""}`}
                onClick={() => setStatusFilter("cancelled")}
                type="button"
              >
                Odwołane
              </button>
              {isFiltered ? (
                <button
                  className="portal-schedule-chip portal-schedule-chip--reset"
                  onClick={() => {
                    setScopeFilter("my");
                    setStatusFilter("all");
                    setSearchValue("");
                  }}
                  type="button"
                >
                  Wyczyść filtry
                </button>
              ) : null}
            </div>

            <div className="portal-schedule-filters__summary">
              {hasItems ? (
                <span>{visibleItems.length} spotkań w bieżącym widoku</span>
              ) : (
                <span>Brak zajęć w tym tygodniu</span>
              )}
            </div>
          </div>
        </section>
      ) : null}

      {!isLoading && !error ? (
        <div className="portal-schedule-weekbar">
          <Button aria-label="Poprzedni tydzień" className="portal-schedule-weekbar__nav" onClick={goToPreviousWeek}>
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </Button>

          <div className="portal-schedule-weekbar__title">Tydzień: {formatWeekRange(weekStart)}</div>

          <Button aria-label="Następny tydzień" className="portal-schedule-weekbar__nav" onClick={goToNextWeek}>
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {!isLoading && !error ? (
        <div className="portal-schedule-grid-wrap">
          <div className="portal-schedule-grid">
            {weekDays.map((day, dayIndex) => {
              const key = dateKey(day);
              const items = dayGroups.get(key) ?? [];
              const isToday = dateKey(day) === dateKey(new Date());

              return (
                <section className={`portal-schedule-day${isToday ? " is-today" : ""}`} key={key}>
                  <header className={`portal-schedule-day__header ${getDayAccentClass(dayIndex)}`}>
                    <span className="portal-schedule-day__name">{DAY_NAMES[day.getDay()]}</span>
                    <span className="portal-schedule-day__date">{formatDayLabel(day)}</span>
                  </header>

                  <div className="portal-schedule-day__body">
                    {items.map((item) => (
                      <article className={`portal-schedule-card ${getStatusClass(item.status)}`} key={item.id}>
                        <div className="portal-schedule-card__time-row">
                          <div className="portal-schedule-card__time">{formatTimeRange(item.startAt, item.endAt)}</div>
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
        Dane pobierane dla zakresu tygodnia według aktualnego czasu systemu.
      </p>
    </div>
  );
}
