import { useEffect, useMemo, useState } from "react";
import { AdminFeedbackContext } from "@/components/common/AdminFeedbackContext";
import FormStatusMessage from "@/components/common/FormStatusMessage";
import Modal from "@/components/common/Modal";
import Panel from "@/components/common/Panel";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import type { Semester } from "@/features/semesters/types/semester";
import TimeGridAllowedDaysPicker from "@/features/time-grids/components/TimeGridAllowedDaysPicker";
import TimeGridRangeDatesPicker from "@/features/time-grids/components/TimeGridRangeDatesPicker";
import TimeGridSingleDaysPicker from "@/features/time-grids/components/TimeGridSingleDaysPicker";
import { timeGridApi } from "@/features/time-grids/api/timeGridApi";
import {
  buildCandidateDates,
  fromStoredIncludedDates,
  isStoredExplicitEmptyIncludedDates,
  resolveIncludedDates,
  syncIncludedDatesForCandidates,
  toStoredIncludedDates,
} from "@/features/time-grids/utils/timeGridRangeDates";
import type {
  CreateTimeGridRequest,
  TimeGrid,
  TimeGridFormState,
  TimeGridSemesterRangeDto,
} from "@/features/time-grids/types/timeGrid";

type DraftDateRange = {
  startDate: string;
  endDate: string;
  childTimeGridName: string;
  includedDates: string[];
};

type DateEntryMode = "range" | "single";

const dateEntryTabs: { key: DateEntryMode; label: string }[] = [
  { key: "range", label: "Zakres dni" },
  { key: "single", label: "Pojedyncze" },
];

const emptyDraftDateRange: DraftDateRange = {
  startDate: "",
  endDate: "",
  childTimeGridName: "",
  includedDates: [],
};

const dayOptions = [
  { value: "1", short: "Pn", label: "Poniedzialek" },
  { value: "2", short: "Wt", label: "Wtorek" },
  { value: "3", short: "Sr", label: "Sroda" },
  { value: "4", short: "Cz", label: "Czwartek" },
  { value: "5", short: "Pt", label: "Piatek" },
  { value: "6", short: "So", label: "Sobota" },
  { value: "7", short: "Nd", label: "Niedziela" },
];

const scopeTypeOptions = [
  { value: "Base", label: "Bazowa" },
  { value: "Derived", label: "Pochodna" },
  { value: "DayFilter", label: "Filtr dni" },
];

const showTimeGridPreview = false;

const defaultAllowedDays = ["1", "2", "3", "4", "5"];

const emptyFormState: TimeGridFormState = {
  id: null,
  parentTimeGridId: "",
  name: "",
  scopeType: "Base",
  description: "",
  weekType: "",
  allowedDays: [...defaultAllowedDays],
  preferredStartTime: "06:00",
  preferredEndTime: "22:00",
  preferredCourseDeliveryForms: "",
  allowedCourseDeliveryForms: "",
  audienceGroup: "",
  priority: "0",
  isActive: true,
};

function formatIncludedDatesSummary(
  includedDates: string,
  startDate: string,
  endDate: string,
  allowedDays: string[]
): string {
  if (isStoredExplicitEmptyIncludedDates(includedDates)) {
    return "Brak dni";
  }

  const candidates = buildCandidateDates(startDate, endDate, allowedDays);
  const resolved = resolveIncludedDates(fromStoredIncludedDates(includedDates), candidates);

  if (resolved.length === 0) {
    return "Brak dni";
  }

  if (resolved.length === candidates.length) {
    return `Wszystkie (${resolved.length})`;
  }

  return `${resolved.length} z ${candidates.length}`;
}

function resolveRangeIncludedDates(
  includedDates: string[],
  startDate: string,
  endDate: string,
  allowedDays: string[]
): string[] {
  return resolveIncludedDates(
    includedDates,
    buildCandidateDates(startDate, endDate, allowedDays)
  );
}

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
    parentTimeGridId: grid.parentTimeGridId ? String(grid.parentTimeGridId) : "",
    name: grid.name,
    scopeType: grid.scopeType || "Base",
    description: grid.description ?? "",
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

function getFilledDraftRanges(ranges: DraftDateRange[]): DraftDateRange[] {
  return ranges.filter(
    (range) =>
      range.startDate ||
      range.endDate ||
      range.childTimeGridName.trim() ||
      range.includedDates.length > 0
  );
}

function toRequest(
  form: TimeGridFormState,
  semesterId: number,
  draftRanges: DraftDateRange[] = []
): CreateTimeGridRequest {
  const parentTimeGridId =
    form.scopeType === "Base" || !form.parentTimeGridId
      ? null
      : Number(form.parentTimeGridId);

  return {
    semesterId,
    parentTimeGridId,
    name: form.name.trim(),
    scopeType: form.scopeType,
    description: form.description.trim() ? form.description.trim() : null,
    weekType: "",
    allowedDays: joinCsv(form.allowedDays),
    preferredStartTime: form.preferredStartTime,
    preferredEndTime: form.preferredEndTime,
    preferredCourseDeliveryForms: "",
    allowedCourseDeliveryForms: "",
    audienceGroup: "",
    priority: 0,
    isActive: form.isActive,
    ranges: getFilledDraftRanges(draftRanges).map((range) => {
      const candidates = buildCandidateDates(range.startDate, range.endDate, form.allowedDays);
      const resolved = resolveRangeIncludedDates(
        range.includedDates,
        range.startDate,
        range.endDate,
        form.allowedDays
      );

      return {
        startDate: range.startDate,
        endDate: range.endDate,
        includedDates: toStoredIncludedDates(range.includedDates, resolved, candidates),
        childTimeGridName: range.childTimeGridName.trim() ? range.childTimeGridName.trim() : null,
        isActive: true,
      };
    }),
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

  if (form.scopeType !== "Base" && !form.parentTimeGridId) {
    return "Wybierz siatke nadrzedna dla siatki pochodnej.";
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

  return null;
}

function validateDraftRanges(
  ranges: DraftDateRange[],
  bounds: { startDate: string; endDate: string } | null,
  mainName: string
): string | null {
  const filledRanges = getFilledDraftRanges(ranges);
  if (filledRanges.length === 0) {
    return "Dodaj co najmniej jeden zakres dat lub wybrane dni.";
  }

  const orderedRanges = [...filledRanges].sort((left, right) =>
    left.startDate.localeCompare(right.startDate) || left.endDate.localeCompare(right.endDate)
  );

  for (const [index, range] of filledRanges.entries()) {
    const rowNumber = index + 1;
    if (!range.startDate || !range.endDate) {
      return `Uzupelnij date od i do w zakresie ${rowNumber}.`;
    }

    if (range.startDate > range.endDate) {
      return `Data do nie moze byc wczesniejsza niz data od w zakresie ${rowNumber}.`;
    }

    if (bounds && (range.startDate < bounds.startDate || range.endDate > bounds.endDate)) {
      return `Zakres ${rowNumber} musi miescic sie w semestrze: ${formatDateLabel(
        bounds.startDate
      )} - ${formatDateLabel(bounds.endDate)}.`;
    }
  }

  for (let index = 1; index < orderedRanges.length; index += 1) {
    if (orderedRanges[index].startDate <= orderedRanges[index - 1].endDate) {
      return "Zakresy dat nie moga sie nakladac. Scal je w jeden wiekszy zakres.";
    }
  }

  const childNames = filledRanges
    .map((range) => range.childTimeGridName.trim())
    .filter(Boolean)
    .map((name) => name.toLocaleLowerCase());
  const uniqueChildNames = new Set(childNames);
  if (uniqueChildNames.size !== childNames.length) {
    return "Nazwy siatek pochodnych w zakresach nie moga sie powtarzac.";
  }

  if (mainName.trim() && childNames.includes(mainName.trim().toLocaleLowerCase())) {
    return "Nazwa siatki pochodnej nie moze byc taka sama jak nazwa siatki glownej.";
  }

  return null;
}

function dayLabel(value: string): string {
  return dayOptions.find((day) => day.value === value)?.short ?? value;
}

function dayFullLabel(value: string): string {
  return dayOptions.find((day) => day.value === value)?.label ?? value;
}

function toDateOnly(value: string): string {
  return value ? value.slice(0, 10) : "";
}

function formatDateLabel(value: string): string {
  const date = toDateOnly(value);
  if (!date) {
    return "-";
  }

  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}

interface ScheduleTimeGridViewProps {
  currentSemesterId?: string;
  onTimeGridsChanged?: () => Promise<void> | void;
}

export default function ScheduleTimeGridView({
  currentSemesterId = "",
  onTimeGridsChanged,
}: ScheduleTimeGridViewProps) {
  const [items, setItems] = useState<TimeGrid[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<TimeGridFormState>(emptyFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [draftRanges, setDraftRanges] = useState<DraftDateRange[]>([{ ...emptyDraftDateRange }]);
  const [singleDaysChildName, setSingleDaysChildName] = useState("");
  const [dateEntryMode, setDateEntryMode] = useState<DateEntryMode>("range");
  const [isParentPickerOpen, setIsParentPickerOpen] = useState(false);
  const [isRangeCopyPickerOpen, setIsRangeCopyPickerOpen] = useState(false);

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
    includedDates: [] as string[],
  });

  const selectedGrid = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId]
  );
  const parentGridOptions = useMemo(
    () =>
      items
        .filter((item) => item.id !== form.id)
        .filter((item) => item.isActive)
        .sort((left, right) => left.name.localeCompare(right.name)),
    [form.id, items]
  );
  const rangeCopyOptions = useMemo(
    () => items.filter((item) => item.isActive).sort((left, right) => left.name.localeCompare(right.name)),
    [items]
  );
  const selectedParentGrid = useMemo(
    () => parentGridOptions.find((grid) => String(grid.id) === form.parentTimeGridId) ?? null,
    [form.parentTimeGridId, parentGridOptions]
  );
  const selectedRangeSemester = useMemo(
    () => semesters.find((semester) => String(semester.id) === rangeSemesterId) ?? null,
    [rangeSemesterId, semesters]
  );
  const selectedRangeSemesterBounds = useMemo(() => {
    if (!selectedRangeSemester) {
      return null;
    }

    return {
      startDate: toDateOnly(selectedRangeSemester.startDate),
      endDate: toDateOnly(selectedRangeSemester.endDate),
    };
  }, [selectedRangeSemester]);
  const currentSemester = useMemo(
    () => semesters.find((semester) => String(semester.id) === currentSemesterId) ?? null,
    [currentSemesterId, semesters]
  );
  const currentSemesterBounds = useMemo(() => {
    if (!currentSemester) {
      return null;
    }

    return {
      startDate: toDateOnly(currentSemester.startDate),
      endDate: toDateOnly(currentSemester.endDate),
    };
  }, [currentSemester]);

  const selectedDays = useMemo(
    () =>
      form.allowedDays
        .slice()
        .sort((left, right) => Number(left) - Number(right)),
    [form.allowedDays]
  );

  const load = async () => {
    if (!currentSemesterId) {
      setItems([]);
      return;
    }

    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      const gridData = await timeGridApi.getAllTimeGrids(currentSemesterId);
      setItems(gridData);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Nie udalo sie pobrac siatek czasowych."));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [currentSemesterId]);

  useEffect(() => {
    void semesterApi.getAllSemesters().then(setSemesters).catch(() => {
      setSemesters([]);
    });
  }, []);

  useEffect(() => {
    if (!currentSemesterId || !semesters.some((semester) => String(semester.id) === currentSemesterId)) {
      return;
    }

    setRangeSemesterId((current) => current || currentSemesterId);
  }, [currentSemesterId, semesters]);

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
    setSemesterRanges([]);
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
      includedDates: [],
    });
  };

  const selectGrid = (grid: TimeGrid) => {
    setSelectedId(grid.id);
    setForm(toFormState(grid));
    setMessage("");
    setError("");
    setRangeSemesterId(currentSemesterId);
    setDraftRanges([{ ...emptyDraftDateRange }]);
    setSingleDaysChildName("");
    setDateEntryMode("range");
    resetRangeEditor();
  };

  const startNew = () => {
    setSelectedId(null);
    setForm(emptyFormState);
    setMessage("");
    setError("");
    setRangeSemesterId(currentSemesterId);
    setDraftRanges([{ ...emptyDraftDateRange }]);
    setSingleDaysChildName("");
    setDateEntryMode("range");
    resetRangeEditor();
  };

  const updateForm = <TField extends keyof TimeGridFormState>(
    field: TField,
    value: TimeGridFormState[TField]
  ) => {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "scopeType" && value === "Base") {
        next.parentTimeGridId = "";
      }
      return next;
    });
  };

  const setAllowedDays = (nextDays: string[]) => {
    setForm((current) => {
      setDraftRanges((drafts) =>
        drafts.map((range) => ({
          ...range,
          includedDates: syncIncludedDatesForCandidates(
            range.includedDates,
            range.startDate,
            range.endDate,
            range.startDate,
            range.endDate,
            nextDays
          ),
        }))
      );
      setRangeForm((currentRangeForm) => ({
        ...currentRangeForm,
        includedDates: syncIncludedDatesForCandidates(
          currentRangeForm.includedDates,
          currentRangeForm.startDate,
          currentRangeForm.endDate,
          currentRangeForm.startDate,
          currentRangeForm.endDate,
          nextDays
        ),
      }));

      return { ...current, allowedDays: nextDays };
    });
  };

  const updateDraftRange = <TField extends keyof DraftDateRange>(
    index: number,
    field: TField,
    value: DraftDateRange[TField]
  ) => {
    setDraftRanges((current) =>
      current.map((range, rangeIndex) => {
        if (rangeIndex !== index) {
          return range;
        }

        return { ...range, [field]: value };
      })
    );
  };

  const updateDraftRangeDates = (
    index: number,
    value: { startDate: string; endDate: string; includedDates: string[] }
  ) => {
    setDraftRanges((current) =>
      current.map((range, rangeIndex) =>
        rangeIndex === index
          ? {
              ...range,
              startDate: value.startDate,
              endDate: value.endDate,
              includedDates: value.includedDates,
            }
          : range
      )
    );
  };

  const addDraftRange = () => {
    setDraftRanges((current) => [...current, { ...emptyDraftDateRange }]);
  };

  const removeDraftRange = (index: number) => {
    setDraftRanges((current) =>
      current.length === 1 ? current : current.filter((_, rangeIndex) => rangeIndex !== index)
    );
  };

  const addDraftRangeFromSingleDays = (value: {
    startDate: string;
    endDate: string;
    includedDates: string[];
    childTimeGridName: string;
  }) => {
    const nextRange: DraftDateRange = {
      startDate: value.startDate,
      endDate: value.endDate,
      childTimeGridName: value.childTimeGridName,
      includedDates: value.includedDates,
    };
    const nextRanges = [...getFilledDraftRanges(draftRanges), nextRange];
    const validation = validateDraftRanges(nextRanges, currentSemesterBounds, form.name);
    if (validation) {
      setMessage("");
      setError(validation);
      return;
    }

    setDraftRanges([...nextRanges, { ...emptyDraftDateRange }]);
    setSingleDaysChildName("");
    setDateEntryMode("range");
    setError("");
    setMessage("Dodano wybrane dni do zakresow.");
  };

  const applySingleDaysToRangeForm = (value: {
    startDate: string;
    endDate: string;
    includedDates: string[];
    childTimeGridName: string;
  }) => {
    setRangeForm((current) => ({
      ...current,
      startDate: value.startDate,
      endDate: value.endDate,
      includedDates: value.includedDates,
      name: value.childTimeGridName || current.name,
    }));
    setEditingRangeId(null);
    setDateEntryMode("range");
    setError("");
    setMessage("Uzupelniono formularz zakresu wybranymi dniami. Zapisz zakres.");
  };

  const chooseParentGrid = (grid: TimeGrid) => {
    updateForm("parentTimeGridId", String(grid.id));
    setIsParentPickerOpen(false);
  };

  const clearParentGrid = () => {
    updateForm("parentTimeGridId", "");
  };

  const copyRangesFromGrid = async (grid: TimeGrid) => {
    const semesterNum = Number(currentSemesterId);
    if (!Number.isFinite(semesterNum) || semesterNum <= 0) {
      setError("Wybierz semestr przed kopiowaniem zakresow.");
      setMessage("");
      return;
    }

    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      const sourceRanges = await timeGridApi.getTimeGridRanges(grid.id, semesterNum);
      const copiedRanges = sourceRanges.map((range) => {
        const startDate = toDateOnly(range.startDate);
        const endDate = toDateOnly(range.endDate);
        return {
          startDate,
          endDate,
          childTimeGridName: "",
          includedDates: fromStoredIncludedDates(range.includedDates),
        };
      });

      if (copiedRanges.length === 0) {
        setError("Wybrana siatka nie ma zakresow dat do skopiowania.");
        return;
      }

      const existingDraftRanges = getFilledDraftRanges(draftRanges);
      const nextRanges = [...existingDraftRanges, ...copiedRanges];
      const validation = validateDraftRanges(nextRanges, currentSemesterBounds, form.name);
      if (validation) {
        setError(validation);
        return;
      }

      setDraftRanges(nextRanges);
      setIsRangeCopyPickerOpen(false);
      setMessage("Skopiowano zakresy dat.");
    } catch (copyError) {
      setError(getErrorMessage(copyError, "Nie udalo sie skopiowac zakresow dat."));
    } finally {
      setIsLoading(false);
    }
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
      const semesterNum = Number(currentSemesterId);
      if (!Number.isFinite(semesterNum) || semesterNum <= 0) {
        setError("Wybierz semestr przed zapisem siatki czasowej.");
        return;
      }

      const createRangeValidation =
        form.id === null ? validateDraftRanges(draftRanges, currentSemesterBounds, form.name) : null;
      if (createRangeValidation) {
        setError(createRangeValidation);
        return;
      }

      const request = toRequest(form, semesterNum, form.id === null ? draftRanges : []);
      const saved =
        form.id === null
          ? await timeGridApi.createTimeGrid(request)
          : await timeGridApi.updateTimeGrid({ ...request, id: form.id });

      if (form.id === null) {
        const refreshedItems = await timeGridApi.getAllTimeGrids(currentSemesterId);
        setItems(refreshedItems);
      } else {
        setItems((current) => current.map((item) => (item.id === saved.id ? saved : item)));
      }
      setSelectedId(saved.id);
      setForm(toFormState(saved));
      setDraftRanges([{ ...emptyDraftDateRange }]);
      setSingleDaysChildName("");
      setDateEntryMode("range");
      setRangeSemesterId((current) => current || currentSemesterId);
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

  const toDateInputValue = toDateOnly;

  const beginEditRange = (range: TimeGridSemesterRangeDto) => {
    const startDate = toDateInputValue(range.startDate);
    const endDate = toDateInputValue(range.endDate);
    setEditingRangeId(range.id);
    setRangeForm({
      startDate,
      endDate,
      name: range.name ?? "",
      priority: String(range.priority),
      isActive: range.isActive,
      includedDates: fromStoredIncludedDates(range.includedDates),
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

    if (
      selectedRangeSemesterBounds &&
      (rangeForm.startDate < selectedRangeSemesterBounds.startDate ||
        rangeForm.endDate > selectedRangeSemesterBounds.endDate)
    ) {
      setError(
        `Zakres musi miescic sie w semestrze: ${formatDateLabel(
          selectedRangeSemesterBounds.startDate
        )} - ${formatDateLabel(selectedRangeSemesterBounds.endDate)}.`
      );
      setMessage("");
      return;
    }

    const semesterNum = Number(rangeSemesterId);
    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      const candidates = buildCandidateDates(
        rangeForm.startDate,
        rangeForm.endDate,
        form.allowedDays
      );
      const resolved = resolveRangeIncludedDates(
        rangeForm.includedDates,
        rangeForm.startDate,
        rangeForm.endDate,
        form.allowedDays
      );
      const payload = {
        timeGridId: form.id,
        semesterId: semesterNum,
        startDate: rangeForm.startDate,
        endDate: rangeForm.endDate,
        includedDates: toStoredIncludedDates(rangeForm.includedDates, resolved, candidates),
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
                  {scopeTypeOptions.find((scope) => scope.value === item.scopeType)?.label ??
                    (item.scopeType || "Bazowa")}
                  {item.parentTimeGridName ? ` po: ${item.parentTimeGridName}` : ""} |{" "}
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
          <div className="time-grid-semester-inheritance-note">
            <strong>Wszystkie siatki dziedzicza z wybranego semestru.</strong>
            <span>
              Zakres semestru jest nadrzednym ograniczeniem dat. Dla kazdego semestru przypisujesz
              osobne zakresy obowiazywania tej siatki.
            </span>
          </div>

          <div className="time-grid-form-section">
            <Input
              id="timeGridName"
              label="Nazwa"
              onValueChange={(value) => updateForm("name", value)}
              value={form.name}
            />

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="timeGridScopeType">Typ siatki</label>
                <select
                  id="timeGridScopeType"
                  onChange={(event) => updateForm("scopeType", event.target.value)}
                  value={form.scopeType}
                >
                  {scopeTypeOptions.map((scope) => (
                    <option key={scope.value} value={scope.value}>
                      {scope.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <span>Dziedziczy z siatki</span>
                <div className="time-grid-modal-picker-field">
                  <button
                    className="time-grid-modal-picker-trigger"
                    disabled={form.scopeType === "Base"}
                    onClick={() => setIsParentPickerOpen(true)}
                    type="button"
                  >
                    <span>
                      {form.scopeType === "Base"
                        ? "(siatka bazowa)"
                        : selectedParentGrid?.name ?? "-- wybierz siatke --"}
                    </span>
                    <strong>Wybierz</strong>
                  </button>
                  {form.scopeType !== "Base" && form.parentTimeGridId ? (
                    <Button disabled={isLoading} onClick={clearParentGrid} type="button" variant="secondary">
                      Wyczysc
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {!form.id ? (
            <>
              <div className="time-grid-form-section">
                <TimeGridAllowedDaysPicker
                  allowedDays={form.allowedDays}
                  disabled={isLoading}
                  onChange={setAllowedDays}
                />
              </div>

              <Panel title="Zakresy dat">
              <div className="time-grid-range-copy-row">
                <p className="time-grid-ranges-hint">
                  Dodaj zakresy obowiazywania tej siatki w aktualnym semestrze albo wybierz
                  pojedyncze dni. Zakresy nie moga sie nakladac.
                </p>
                <div className="time-grid-range-copy-actions">
                  <Button
                    disabled={isLoading || rangeCopyOptions.length === 0}
                    onClick={() => setIsRangeCopyPickerOpen(true)}
                    type="button"
                    variant="secondary"
                  >
                    Kopiuj zakresy dat z innej siatki
                  </Button>
                </div>
              </div>
              {currentSemesterBounds ? (
                <div className="time-grid-semester-range-box">
                  <span>Zakres nadrzedny semestru</span>
                  <strong>
                    {formatDateLabel(currentSemesterBounds.startDate)} -{" "}
                    {formatDateLabel(currentSemesterBounds.endDate)}
                  </strong>
                </div>
              ) : null}
              <div className="editor-tabs time-grid-date-entry-tabs" role="tablist" aria-label="Sposob dodawania dat">
                {dateEntryTabs.map((tab) => (
                  <button
                    className={`editor-tab ${dateEntryMode === tab.key ? "is-active" : ""}`}
                    key={tab.key}
                    onClick={() => setDateEntryMode(tab.key)}
                    type="button"
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              {dateEntryMode === "range" ? (
              <div className="time-grid-draft-ranges">
                {draftRanges.map((range, index) => (
                  <div className="time-grid-draft-range-block" key={index}>
                    <div className="time-grid-draft-range-row">
                      <Input
                        id={`draftRangeChildName${index}`}
                        label="Nazwa opcjonalnie jeśli chcesz dodać nową siatkę"
                        onValueChange={(value) => updateDraftRange(index, "childTimeGridName", value)}
                        value={range.childTimeGridName}
                      />
                      <div className="time-grid-draft-range-actions">
                        <Button
                          disabled={isLoading}
                          onClick={addDraftRange}
                          type="button"
                          variant="secondary"
                        >
                          +
                        </Button>
                        <Button
                          disabled={isLoading || draftRanges.length === 1}
                          onClick={() => removeDraftRange(index)}
                          type="button"
                          variant="danger"
                        >
                          -
                        </Button>
                      </div>
                    </div>
                    <TimeGridRangeDatesPicker
                      allowedDays={form.allowedDays}
                      bounds={
                        currentSemesterBounds
                          ? {
                              minDate: currentSemesterBounds.startDate,
                              maxDate: currentSemesterBounds.endDate,
                            }
                          : null
                      }
                      disabled={isLoading}
                      endDate={range.endDate}
                      includedDates={range.includedDates}
                      onChange={(value) => updateDraftRangeDates(index, value)}
                      startDate={range.startDate}
                    />
                  </div>
                ))}
              </div>
              ) : (
              <TimeGridSingleDaysPicker
                allowedDays={form.allowedDays}
                bounds={
                  currentSemesterBounds
                    ? {
                        minDate: currentSemesterBounds.startDate,
                        maxDate: currentSemesterBounds.endDate,
                      }
                    : null
                }
                childTimeGridName={singleDaysChildName}
                disabled={isLoading}
                onAdd={addDraftRangeFromSingleDays}
                onChildTimeGridNameChange={setSingleDaysChildName}
                showChildNameField
              />
              )}
            </Panel>
            </>
          ) : null}

          <div className="time-grid-form-section">
            {form.id ? (
              <TimeGridAllowedDaysPicker
                allowedDays={form.allowedDays}
                disabled={isLoading}
                onChange={setAllowedDays}
              />
            ) : null}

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

            <label className="checkbox-field time-grid-active-field">
              <input
                checked={form.isActive}
                onChange={(event) => updateForm("isActive", event.target.checked)}
                type="checkbox"
              />
              <span>Aktywna</span>
            </label>
          </div>

          {showTimeGridPreview ? (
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
                          <span>Widoczne w filtrach administratora.</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {form.id ? (
            <Panel title="Zakresy dat">
              
              <div className="field">
                <label htmlFor="rangeSemester">Semestr</label>
                <select
                  id="rangeSemester"
                  onChange={(event) => {
                    setRangeSemesterId(event.target.value);
                    setSemesterRanges([]);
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
              {selectedRangeSemester && selectedRangeSemesterBounds ? (
                <div className="time-grid-semester-range-box">
                  <span>Zakres nadrzedny semestru</span>
                  <strong>
                    {formatDateLabel(selectedRangeSemesterBounds.startDate)} -{" "}
                    {formatDateLabel(selectedRangeSemesterBounds.endDate)}
                  </strong>
                </div>
              ) : null}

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
                          <th>Wybrane dni</th>
                          <th>Nazwa</th>
                          <th>Aktywny</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {semesterRanges.length === 0 ? (
                          <tr>
                            <td colSpan={6}>
                              Brak zakresow dat dla tej siatki w wybranym semestrze.
                            </td>
                          </tr>
                        ) : (
                          semesterRanges.map((range) => (
                            <tr key={range.id}>
                              <td>{toDateInputValue(range.startDate)}</td>
                              <td>{toDateInputValue(range.endDate)}</td>
                              <td>
                                {formatIncludedDatesSummary(
                                  range.includedDates,
                                  toDateInputValue(range.startDate),
                                  toDateInputValue(range.endDate),
                                  form.allowedDays
                                )}
                              </td>
                              <td>{range.name || "-"}</td>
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

                  <div className="time-grid-range-edit-form">
                  <div className="editor-tabs time-grid-date-entry-tabs" role="tablist" aria-label="Sposob dodawania dat">
                    {dateEntryTabs.map((tab) => (
                      <button
                        className={`editor-tab ${dateEntryMode === tab.key ? "is-active" : ""}`}
                        key={tab.key}
                        onClick={() => setDateEntryMode(tab.key)}
                        type="button"
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  {dateEntryMode === "range" ? (
                  <TimeGridRangeDatesPicker
                    allowedDays={form.allowedDays}
                    bounds={
                      selectedRangeSemesterBounds
                        ? {
                            minDate: selectedRangeSemesterBounds.startDate,
                            maxDate: selectedRangeSemesterBounds.endDate,
                          }
                        : null
                    }
                    disabled={isLoading}
                    endDate={rangeForm.endDate}
                    includedDates={rangeForm.includedDates}
                    onChange={(value) =>
                      setRangeForm((current) => ({
                        ...current,
                        startDate: value.startDate,
                        endDate: value.endDate,
                        includedDates: value.includedDates,
                      }))
                    }
                    startDate={rangeForm.startDate}
                  />
                  ) : (
                  <TimeGridSingleDaysPicker
                    allowedDays={form.allowedDays}
                    bounds={
                      selectedRangeSemesterBounds
                        ? {
                            minDate: selectedRangeSemesterBounds.startDate,
                            maxDate: selectedRangeSemesterBounds.endDate,
                          }
                        : null
                    }
                    disabled={isLoading}
                    onAdd={applySingleDaysToRangeForm}
                  />
                  )}
                  <div className="time-grid-draft-range-row time-grid-existing-range-editor">
                    <div className="time-grid-draft-range-actions">
                      <Button
                        disabled={isLoading}
                        onClick={() => void saveSemesterRange()}
                        type="button"
                        variant="primary"
                      >
                        {editingRangeId !== null ? "Zapisz zakres" : "Dodaj zakres"}
                      </Button>
                      {editingRangeId !== null ? (
                        <Button
                          disabled={isLoading}
                          onClick={() => resetRangeEditor()}
                          type="button"
                          variant="secondary"
                        >
                          Anuluj
                        </Button>
                      ) : null}
                    </div>
                  </div>
                  <div className="field">
                    <Input
                      id="rangeName"
                      label="Nazwa (opcjonalnie)"
                      onValueChange={(value) => setRangeForm((current) => ({ ...current, name: value }))}
                      value={rangeForm.name}
                    />
                  </div>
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
                </div>
              ) : null}
            </Panel>
          ) : null}

          <div className="time-grid-form-section time-grid-description-section">
            <div className="field">
              <label htmlFor="timeGridDescription">Opis</label>
              <textarea
                id="timeGridDescription"
                onChange={(event) => updateForm("description", event.target.value)}
                rows={4}
                value={form.description}
              />
            </div>
          </div>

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
      <Modal
        isOpen={isParentPickerOpen}
        onClose={() => setIsParentPickerOpen(false)}
        title="Wybierz siatke dziedziczenia"
      >
        <div className="time-grid-picker-modal">
          {parentGridOptions.length === 0 ? (
            <div className="empty-box">Brak siatek do wyboru w tym semestrze.</div>
          ) : (
            <div className="time-grid-picker-modal-list">
              {parentGridOptions.map((grid) => (
                <button
                  className={`time-grid-picker-modal-option${
                    form.parentTimeGridId === String(grid.id) ? " is-selected" : ""
                  }`}
                  key={grid.id}
                  onClick={() => chooseParentGrid(grid)}
                  type="button"
                >
                  <strong>{grid.name}</strong>
                  <span>
                    {scopeTypeOptions.find((scope) => scope.value === grid.scopeType)?.label ??
                      (grid.scopeType || "Bazowa")}
                    {grid.parentTimeGridName ? ` po: ${grid.parentTimeGridName}` : ""}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>
      <Modal
        isOpen={isRangeCopyPickerOpen}
        onClose={() => setIsRangeCopyPickerOpen(false)}
        title="Kopiuj zakresy dat z siatki"
      >
        <div className="time-grid-picker-modal">
          {rangeCopyOptions.length === 0 ? (
            <div className="empty-box">Brak siatek do wyboru w tym semestrze.</div>
          ) : (
            <div className="time-grid-picker-modal-list">
              {rangeCopyOptions
                .map((grid) => (
                  <button
                    className="time-grid-picker-modal-option"
                    disabled={isLoading}
                    key={grid.id}
                    onClick={() => void copyRangesFromGrid(grid)}
                    type="button"
                  >
                    <strong>{grid.name}</strong>
                    <span>
                      {scopeTypeOptions.find((scope) => scope.value === grid.scopeType)?.label ??
                        (grid.scopeType || "Bazowa")}
                      {grid.parentTimeGridName ? ` po: ${grid.parentTimeGridName}` : ""}
                    </span>
                  </button>
                ))}
            </div>
          )}
        </div>
      </Modal>
    </AdminFeedbackContext.Provider>
  );
}
