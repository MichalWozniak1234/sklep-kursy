import { useEffect, useMemo, useRef, useState } from "react";
import Pagination from "@/components/common/Pagination";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import CoursePickerModal from "@/features/courses/components/CoursePickerModal";
import type { CourseListItem } from "@/features/courses/types/course";
import type { StudentPickerItem } from "@/features/students/types/student";
import SubjectPickerModal from "@/features/subjects/components/SubjectPickerModal";
import type { SubjectListItem } from "@/features/subjects/types/subject";
import { studentGroupApi } from "@/features/student-groups/api/studentGroupApi";
import { toUpdateStudentGroupRequestFromGroup } from "@/features/student-groups/mappers/studentGroupMappers";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";
import { studyPlanApi } from "@/features/study-plans/api/studyPlanApi";
import StudyPlanSpecializationPickerModal from "@/features/study-plans/components/StudyPlanSpecializationPickerModal";
import StudyPlanStudentGroupLinkModal from "@/features/study-plans/components/StudyPlanStudentGroupLinkModal";
import StudyPlanStudentPickerModal from "@/features/study-plans/components/StudyPlanStudentPickerModal";
import { deliveryModeApi } from "@/features/delivery-modes/api/deliveryModeApi";
import { universityApi } from "@/features/universities/api/universityApi";
import { fieldOfStudyApi } from "@/features/field-of-studies/api/fieldOfStudyApi";
import { studyLanguageApi } from "@/features/study-languages/api/studyLanguageApi";
import { facultyApi } from "@/features/faculties/api/facultyApi";
import { studyTypeApi } from "@/features/study-types/api/studyTypeApi";
import { specializationApi } from "@/features/specializations/api/specializationApi";
import { semesterApi } from "@/features/semesters/api/semesterApi";
import type { Semester } from "@/features/semesters/types/semester";
import { buildCourseSemesterMismatchMessage } from "@/features/study-plans/utils/studyPlanSemesterCalendarMapper";
import { getStudyPlansApiErrorMessage } from "@/features/study-plans/mappers/studyPlanMappers";
import type { StudyPlan, StudyPlanItem, StudyPlanStudentAssignment } from "@/features/study-plans/types/studyPlan";
import type { EditableStudyPlanField, StudyPlanFormState } from "@/features/study-plans/types/studyPlanForm";
import { STUDY_PLAN_STUDENT_SOURCE } from "@/features/study-plans/types/studyPlanForm";
import { StudyPlanTuitionRates } from "@/features/student-billing/components/BillingAdminSections";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

type StudyPlanTab = "details" | "program" | "students" | "tuition";

interface UnlockCourseSelection {
  courseId: number;
  courseTitle: string;
  courseCode: string;
}

async function loadAllLinkedGroups(studyPlanId: number): Promise<StudentGroupListItem[]> {
  const pageSize = 100;
  const first = await studentGroupApi.getStudentGroupList({
    page: 1,
    pageSize,
    studyPlanId,
    sortKey: "code",
    sortDirection: "asc",
  });
  const items = [...first.items];
  for (let page = 2; page <= first.totalPages; page += 1) {
    const next = await studentGroupApi.getStudentGroupList({
      page,
      pageSize,
      studyPlanId,
      sortKey: "code",
      sortDirection: "asc",
    });
    items.push(...next.items);
  }
  return items;
}

interface StudyPlanFormProps {
  formState: StudyPlanFormState;
  isCreating: boolean;
  isLoadingDetails: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onRefreshDetails: () => Promise<void>;
  onSave: () => void;
  onUpdateField: (field: EditableStudyPlanField, value: string) => void;
  onUpdateSpecializations: (values: string[]) => void;
  onExtrasError?: (message: string) => void;
  selectedPlanDetails: StudyPlan | null;
}

const tabs: { key: StudyPlanTab; label: string }[] = [
  { key: "details", label: "Dane planu" },
  { key: "program", label: "Program" },
  { key: "students", label: "Studenci" },
  { key: "tuition", label: "Stawki czesnego" },
];

export default function StudyPlanForm({
  formState,
  isCreating,
  isLoadingDetails,
  isSaving,
  onCancel,
  onDelete,
  onRefreshDetails,
  onSave,
  onUpdateField,
  onUpdateSpecializations,
  onExtrasError,
  selectedPlanDetails,
}: StudyPlanFormProps) {
  const [activeTab, setActiveTab] = useState<StudyPlanTab>("details");
  const [activeSemester, setActiveSemester] = useState("1");
  const [subjectPickerRowIndex, setSubjectPickerRowIndex] = useState<number | null>(null);
  const [coursePickerRowIndex, setCoursePickerRowIndex] = useState<number | null>(null);
  const [isUnlockCoursePickerOpen, setIsUnlockCoursePickerOpen] = useState(false);
  const [pendingStudents, setPendingStudents] = useState<StudentPickerItem[]>([]);
  const [removedStudentProfileIds, setRemovedStudentProfileIds] = useState<number[]>([]);
  const [serverStudents, setServerStudents] = useState<StudyPlanStudentAssignment[]>([]);
  const [studentPage, setStudentPage] = useState(1);
  const [studentSearchText, setStudentSearchText] = useState("");
  const [debouncedStudentSearch, setDebouncedStudentSearch] = useState("");
  const [studentTotalCount, setStudentTotalCount] = useState(0);
  const [studentTotalPages, setStudentTotalPages] = useState(0);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [studentReloadEpoch, setStudentReloadEpoch] = useState(0);
  const [unlockCourses, setUnlockCourses] = useState<UnlockCourseSelection[]>([]);
  const [draftItems, setDraftItems] = useState<StudyPlanItem[]>([]);
  const [isSavingExtras, setIsSavingExtras] = useState(false);
  const [isLoadingProgram, setIsLoadingProgram] = useState(false);
  const [programReloadEpoch, setProgramReloadEpoch] = useState(0);
  const [linkedGroups, setLinkedGroups] = useState<StudentGroupListItem[]>([]);
  const [universities, setUniversities] = useState<{ id: number; name: string }[]>([]);
  const [fieldOfStudies, setFieldOfStudies] = useState<{ id: number; name: string }[]>([]);
  const [deliveryModes, setDeliveryModes] = useState<{ id: number; name: string }[]>([]);
  const [studyTypes, setStudyTypes] = useState<{ id: number; name: string }[]>([]);
  const [studyLanguages, setStudyLanguages] = useState<{ id: number; name: string }[]>([]);
  const [faculties, setFaculties] = useState<{ id: number; name: string }[]>([]);
  const [specializations, setSpecializations] = useState<{ id: number; name: string }[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [isSpecializationModalOpen, setIsSpecializationModalOpen] = useState(false);
  const [isStudentPickerOpen, setIsStudentPickerOpen] = useState(false);
  const [isGroupLinkModalOpen, setIsGroupLinkModalOpen] = useState(false);
  const studentServerSearch = toServerSearch(debouncedStudentSearch);
  const previousPlanIdRef = useRef(formState.id);
  const previousStudentsTabRef = useRef(activeTab === "students");

  if (previousPlanIdRef.current !== formState.id) {
    previousPlanIdRef.current = formState.id;
    setPendingStudents([]);
    setRemovedStudentProfileIds([]);
    setServerStudents([]);
    setStudentTotalCount(0);
    setStudentTotalPages(0);
    setStudentPage(1);
    setStudentSearchText("");
    setDebouncedStudentSearch("");
    setDraftItems([]);
    setUnlockCourses([]);
    if (activeTab === "students" && formState.id) {
      setIsLoadingStudents(true);
    }
  }

  if (previousStudentsTabRef.current !== (activeTab === "students")) {
    previousStudentsTabRef.current = activeTab === "students";
    if (activeTab === "students" && formState.id && serverStudents.length === 0) {
      setIsLoadingStudents(true);
    }
  }

  useEffect(() => {
    void Promise.all([
      universityApi.getAllUniversities(),
      fieldOfStudyApi.getAllFieldOfStudies(),
      deliveryModeApi.getAllDeliveryModes(),
      studyTypeApi.getAllStudyTypes(),
      studyLanguageApi.getAllStudyLanguages(),
      facultyApi.getAllFaculties(),
      specializationApi.getAllSpecializations(),
      semesterApi.getAllSemesters(),
    ]).then(([universityList, fieldList, modeList, typeList, languageList, facultyList, specializationList, semesterList]) => {
      setUniversities(universityList);
      setFieldOfStudies(fieldList);
      setDeliveryModes(modeList);
      setStudyTypes(typeList);
      setStudyLanguages(languageList);
      setFaculties(facultyList);
      setSpecializations(specializationList);
      setSemesters(semesterList);
    });
  }, []);

  useEffect(() => {
    if (!formState.id || activeTab !== "program") {
      return;
    }

    let cancelled = false;
    setIsLoadingProgram(true);

    void studyPlanApi
      .getSemesterItems(formState.id, Number(activeSemester))
      .then((items) => {
        if (!cancelled) {
          setDraftItems(items);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setDraftItems([]);
          onExtrasError?.(getStudyPlansApiErrorMessage(error, "Nie udało się pobrać przedmiotów semestru."));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingProgram(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, activeSemester, formState.id, onExtrasError, programReloadEpoch]);

  useEffect(() => {
    if (!formState.id || activeTab !== "program") {
      return;
    }

    let cancelled = false;

    void studyPlanApi
      .getUnlockRules(formState.id)
      .then((rules) => {
        if (!cancelled) {
          setUnlockCourses(
            rules.map((rule) => ({
              courseId: rule.courseId,
              courseTitle: rule.courseTitle,
              courseCode: rule.courseCode,
            })),
          );
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setUnlockCourses([]);
          onExtrasError?.(getStudyPlansApiErrorMessage(error, "Nie udało się pobrać reguł odblokowania."));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, formState.id, onExtrasError, programReloadEpoch]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedStudentSearch((previous) => {
        if (previous !== studentSearchText) {
          setStudentPage(1);
        }

        return studentSearchText;
      });
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [studentSearchText]);

  useEffect(() => {
    if (!formState.id || activeTab !== "students") {
      setLinkedGroups([]);
      return;
    }

    let cancelled = false;

    void loadAllLinkedGroups(formState.id)
      .then((groups) => {
        if (!cancelled) {
          setLinkedGroups(groups);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLinkedGroups([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, formState.id, selectedPlanDetails]);

  useEffect(() => {
    if (!formState.id || activeTab !== "students") {
      return;
    }

    let cancelled = false;
    setIsLoadingStudents(true);

    void studyPlanApi
      .getStudents(formState.id, {
        page: studentPage,
        pageSize: DEFAULT_PAGE_SIZE,
        search: studentServerSearch,
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setServerStudents(data.items);
        setStudentTotalCount(data.totalCount);
        setStudentTotalPages(data.totalPages);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        const empty = emptyPagedResult<StudyPlanStudentAssignment>();
        setServerStudents(empty.items);
        setStudentTotalCount(0);
        setStudentTotalPages(0);
        onExtrasError?.("Nie udało się pobrać studentów planu.");
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingStudents(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, formState.id, onExtrasError, studentPage, studentReloadEpoch, studentServerSearch]);

  async function reloadLinkedGroups() {
    if (!formState.id) {
      return;
    }

    const groups = await loadAllLinkedGroups(formState.id);
    setLinkedGroups(groups);
  }

  function reportExtrasError(error: unknown, fallback: string) {
    onExtrasError?.(getStudyPlansApiErrorMessage(error, fallback));
  }

  const displayedStudents = useMemo(
    () => serverStudents.filter((student) => !removedStudentProfileIds.includes(student.studentProfileId)),
    [removedStudentProfileIds, serverStudents],
  );

  const mergedStudents = useMemo(() => {
    const pendingAssignments: StudyPlanStudentAssignment[] = pendingStudents.map((student) => ({
      studentProfileId: student.id,
      studentFullName: student.fullName,
      studentNumber: student.studentNumber,
      isPrimary: false,
      source: STUDY_PLAN_STUDENT_SOURCE.manual,
      sourceLabel: "Ręcznie (do zapisu)",
      sourceGroupId: null,
      sourceGroupCode: "",
      assignedAt: "",
    }));

    return studentPage === 1 ? [...pendingAssignments, ...displayedStudents] : displayedStudents;
  }, [displayedStudents, pendingStudents, studentPage]);

  if (!isCreating && !selectedPlanDetails && !formState.id) {
    return <div className="empty-box">Wybierz plan z listy.</div>;
  }

  const studyYearsStart = Number(formState.studyYearsStart || 0);
  const programSemesterNumber = Number(activeSemester);
  const firstSemesterType = Number(formState.firstSemesterType || 0);
  const isShopPlan = formState.type === "2";
  const semesterCount = Math.max(Number(formState.semesterCount || 1), 1);
  const canEditExtras = Boolean(formState.id && !isLoadingDetails);
  const assignedStudentIds = pendingStudents.map((student) => student.id);
  const studentListCount = Math.max(0, studentTotalCount - removedStudentProfileIds.length) + pendingStudents.length;

  const selectedSpecializationLabels = formState.specializationIds
    .map((id) => specializations.find((item) => String(item.id) === id)?.name)
    .filter((name): name is string => Boolean(name));
  const specializationTriggerLabel =
    selectedSpecializationLabels.length === 0
      ? "Wybierz specjalności..."
      : selectedSpecializationLabels.join(", ");

  async function saveSemesterItems() {
    if (!formState.id) return;
    setIsSavingExtras(true);
    try {
      await studyPlanApi.updateSemesterItems({
        studyPlanId: formState.id,
        semesterNumber: Number(activeSemester),
        items: draftItems.map((item, index) => ({
          subjectId: item.subjectId,
          courseId: item.courseId,
          sortOrder: index + 1,
          language: item.language || "polski",
          ectsOverride: item.ectsOverride,
          hours: item.hours.map((hour) => ({
            courseDeliveryFormId: hour.courseDeliveryFormId,
            hours: hour.hours,
          })),
        })),
      });
      setProgramReloadEpoch((current) => current + 1);
      await onRefreshDetails();
    } catch (error) {
      reportExtrasError(error, "Nie udało się zapisać przedmiotów semestru.");
    } finally {
      setIsSavingExtras(false);
    }
  }

  async function saveUnlockRules() {
    if (!formState.id) return;
    setIsSavingExtras(true);
    try {
      await studyPlanApi.updateUnlockRules({
        studyPlanId: formState.id,
        courseIds: unlockCourses.map((course) => course.courseId),
      });
      setProgramReloadEpoch((current) => current + 1);
      await onRefreshDetails();
    } catch (error) {
      reportExtrasError(error, "Nie udało się zapisać reguł odblokowania.");
    } finally {
      setIsSavingExtras(false);
    }
  }

  async function saveStudents() {
    if (!formState.id) return;
    setIsSavingExtras(true);
    try {
      await studyPlanApi.assignStudents({
        studyPlanId: formState.id,
        studentProfileIds: pendingStudents.map((student) => student.id),
        removedStudentProfileIds,
        primaryStudentProfileId: null,
      });
      setPendingStudents([]);
      setRemovedStudentProfileIds([]);
      setStudentReloadEpoch((current) => current + 1);
      await onRefreshDetails();
    } catch (error) {
      reportExtrasError(error, "Nie udało się zapisać studentów planu.");
    } finally {
      setIsSavingExtras(false);
    }
  }

  async function syncEnrollments() {
    if (!formState.id) return;
    setIsSavingExtras(true);
    try {
      await studyPlanApi.syncEnrollments(formState.id);
    } catch (error) {
      reportExtrasError(error, "Nie udało się zsynchronizować zapisów.");
    } finally {
      setIsSavingExtras(false);
    }
  }

  async function linkGroup(groupId: number) {
    if (!formState.id) {
      return;
    }

    setIsSavingExtras(true);
    try {
      const group = await studentGroupApi.getStudentGroupFormById(groupId);
      await studentGroupApi.updateStudentGroup(
        toUpdateStudentGroupRequestFromGroup(group, { studyPlanId: formState.id }),
      );
      await reloadLinkedGroups();
      setStudentReloadEpoch((current) => current + 1);
      await onRefreshDetails();
    } catch (error) {
      reportExtrasError(error, "Nie udało się powiązać grupy studenckiej.");
    } finally {
      setIsSavingExtras(false);
    }
  }

  async function unlinkGroup(groupId: number) {
    setIsSavingExtras(true);
    try {
      const group = await studentGroupApi.getStudentGroupFormById(groupId);
      await studentGroupApi.updateStudentGroup(
        toUpdateStudentGroupRequestFromGroup(group, { studyPlanId: null }),
      );
      await reloadLinkedGroups();
      setStudentReloadEpoch((current) => current + 1);
      await onRefreshDetails();
    } catch (error) {
      reportExtrasError(error, "Nie udało się odłączyć grupy studenckiej.");
    } finally {
      setIsSavingExtras(false);
    }
  }

  function addStudent(student: StudentPickerItem) {
    if (!student.id || pendingStudents.some((item) => item.id === student.id)) {
      return;
    }

    setRemovedStudentProfileIds((current) => current.filter((id) => id !== student.id));
    setPendingStudents((current) =>
      current.some((item) => item.id === student.id) ? current : [...current, student],
    );
  }

  function removeDisplayedStudent(student: StudyPlanStudentAssignment) {
    if (student.source !== STUDY_PLAN_STUDENT_SOURCE.manual) {
      onExtrasError?.("Studentów z grupy usuń w module Grupy studentów.");
      return;
    }

    if (pendingStudents.some((item) => item.id === student.studentProfileId)) {
      setPendingStudents((current) => current.filter((item) => item.id !== student.studentProfileId));
      return;
    }

    setRemovedStudentProfileIds((current) =>
      current.includes(student.studentProfileId) ? current : [...current, student.studentProfileId],
    );
  }

  function removeDraftItem(index: number) {
    setDraftItems((current) => current.filter((_, rowIndex) => rowIndex !== index));
  }

  function addDraftItem() {
    setDraftItems((current) => [
      ...current,
      {
        id: 0,
        subjectId: 0,
        subjectCode: "",
        subjectTitle: "",
        courseId: null,
        courseTitle: null,
        courseSemesterId: null,
        courseSemesterName: null,
        sortOrder: current.length + 1,
        language: "polski",
        ectsOverride: null,
        ects: null,
        hours: [],
      },
    ]);
  }

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Plan studiów</p>
          <h2 className="entity-editor-title">{formState.name || "Nowy plan studiów"}</h2>
          <p>{formState.code || "Uzupełnij dane planu."}</p>
        </div>
      </div>

      <div className="editor-tabs" role="tablist" aria-label="Sekcje planu studiów">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`editor-tab ${activeTab === tab.key ? "is-active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "details" ? (
        <>
          <section className="editor-section">
            <div className="editor-section-heading">
              <h3>Podstawowe</h3>
            </div>
            <div className="form-grid-2">
              <Select id="studyPlanType" label="Typ" onValueChange={(v) => onUpdateField("type", v)} value={formState.type}>
                <option value="1">Kierunek (formalny)</option>
                <option value="2">Pakiet sklepowy</option>
              </Select>
              <Input id="studyPlanCode" label="Kod" onValueChange={(v) => onUpdateField("code", v)} value={formState.code} />
              <Input id="studyPlanName" label="Nazwa" onValueChange={(v) => onUpdateField("name", v)} value={formState.name} />
              <Input id="studyPlanSemesters" label="Liczba semestrów" onValueChange={(v) => onUpdateField("semesterCount", v)} type="number" value={formState.semesterCount} />
              <Input id="studyPlanBadge" label="Etykieta" onValueChange={(v) => onUpdateField("badgeLabel", v)} value={formState.badgeLabel} />
              <Checkbox checked={formState.isActive === "true"} id="studyPlanActive" label="Aktywny" onCheckedChange={(c) => onUpdateField("isActive", c ? "true" : "false")} />
            </div>
          </section>

          <section className="editor-section">
            <div className="editor-section-heading">
              <h3>Informacje (karta studenta)</h3>
            </div>
            <div className="form-grid-2">
              <Select id="universityId" label="Uczelnia" onValueChange={(v) => onUpdateField("universityId", v)} value={formState.universityId}>
                <option value="">— wybierz —</option>
                {universities.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
              <Select id="fieldOfStudyId" label="Kierunek" onValueChange={(v) => onUpdateField("fieldOfStudyId", v)} value={formState.fieldOfStudyId}>
                <option value="">— wybierz —</option>
                {fieldOfStudies.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
              <Select id="deliveryModeId" label="Tryb realizacji" onValueChange={(v) => onUpdateField("deliveryModeId", v)} value={formState.deliveryModeId}>
                <option value="">— wybierz —</option>
                {deliveryModes.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
              <Select id="studyTypeId" label="Rodzaj" onValueChange={(v) => onUpdateField("studyTypeId", v)} value={formState.studyTypeId}>
                <option value="">— wybierz —</option>
                {studyTypes.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
              <Select id="studyLanguageId" label="Język" onValueChange={(v) => onUpdateField("studyLanguageId", v)} value={formState.studyLanguageId}>
                <option value="">— wybierz —</option>
                {studyLanguages.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
              <Select id="facultyId" label="Wydział" onValueChange={(v) => onUpdateField("facultyId", v)} value={formState.facultyId}>
                <option value="">— wybierz —</option>
                {faculties.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </Select>
              <Input id="studyYearsStart" label="Rok od" onValueChange={(v) => onUpdateField("studyYearsStart", v)} type="number" value={formState.studyYearsStart} />
              <Input id="studyYearsEnd" label="Rok do" onValueChange={(v) => onUpdateField("studyYearsEnd", v)} type="number" value={formState.studyYearsEnd} />
              <Select id="firstSemesterType" label="Pierwszy semestr" onValueChange={(v) => onUpdateField("firstSemesterType", v)} value={formState.firstSemesterType}>
                <option value="0">Zimowy</option>
                <option value="1">Letni</option>
              </Select>
            </div>

            <div className="field">
              <label htmlFor="studyPlanSpecializationsTrigger">Specjalności</label>
              <button
                className="field-trigger-button"
                disabled={isSaving}
                id="studyPlanSpecializationsTrigger"
                onClick={() => setIsSpecializationModalOpen(true)}
                type="button"
              >
                {specializationTriggerLabel}
              </button>
            </div>

            {selectedSpecializationLabels.length > 0 ? (
              <ul className="study-plan-tag-list">
                {selectedSpecializationLabels.map((name) => (
                  <li className="study-plan-tag-list__item" key={name}>{name}</li>
                ))}
              </ul>
            ) : null}
          </section>
        </>
      ) : null}

      {activeTab === "program" && canEditExtras ? (
        <>
          <section className="editor-section">
            <div className="editor-section-heading">
              <h3>Przedmioty w semestrze</h3>
            </div>
            <div className="study-plan-semester-picker">
              <Select id="activeSemester" label="Semestr" onValueChange={setActiveSemester} value={activeSemester}>
                {Array.from({ length: semesterCount }, (_, index) => (
                  <option key={index + 1} value={String(index + 1)}>
                    Semestr {index + 1}
                  </option>
                ))}
              </Select>
            </div>
            <div className="study-plan-items-editor">
              {isLoadingProgram && draftItems.length === 0 ? (
                <p className="study-plan-empty-hint">Ładowanie przedmiotów...</p>
              ) : (
              draftItems.map((item, index) => {
                const courseSemesterMismatch =
                  item.courseSemesterId && studyYearsStart > 0
                    ? buildCourseSemesterMismatchMessage(
                        item.courseSemesterId,
                        item.courseSemesterName ?? "",
                        studyYearsStart,
                        programSemesterNumber,
                        semesters,
                        firstSemesterType,
                      )
                    : null;

                return (
                <div className="study-plan-item-row" key={`${item.id}-${index}`}>
                  <div className="field">
                    <label htmlFor={`studyPlanItemSubject-${index}`}>Przedmiot</label>
                    <button
                      className="field-trigger-button"
                      id={`studyPlanItemSubject-${index}`}
                      onClick={() => setSubjectPickerRowIndex(index)}
                      type="button"
                    >
                      {item.subjectCode
                        ? `${item.subjectCode} — ${item.subjectTitle}`
                        : "Wybierz przedmiot"}
                    </button>
                  </div>
                  <div className="field">
                    <label htmlFor={`studyPlanItemCourse-${index}`}>Kurs</label>
                    <button
                      className="field-trigger-button"
                      id={`studyPlanItemCourse-${index}`}
                      onClick={() => setCoursePickerRowIndex(index)}
                      type="button"
                    >
                      {item.courseTitle || "Wybierz kurs (opcjonalnie)"}
                    </button>
                  </div>
                  {courseSemesterMismatch ? (
                    <p className="study-plan-item-row__warning" role="status">
                      {courseSemesterMismatch}
                    </p>
                  ) : null}
                  <div className="study-plan-item-row__actions">
                    <Button
                      disabled={isSavingExtras}
                      onClick={() => removeDraftItem(index)}
                      type="button"
                      variant="danger"
                    >
                      Usuń
                    </Button>
                  </div>
                </div>
              );
              })
              )}
            </div>
            <div className="entity-editor-actions">
              <Button onClick={addDraftItem} type="button" variant="secondary">
                Dodaj przedmiot
              </Button>
              <Button disabled={isSavingExtras} onClick={() => void saveSemesterItems()} type="button">
                Zapisz przedmioty
              </Button>
            </div>
          </section>

          {isShopPlan ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Odblokowanie (kursy sklepu)</h3>
              </div>
              <div className="field">
                <label htmlFor="studyPlanUnlockCoursesTrigger">Kursy odblokowujące plan</label>
                {unlockCourses.length === 0 ? (
                  <p className="study-plan-empty-hint">Brak wybranych kursów.</p>
                ) : (
                  <ul className="study-plan-tag-list">
                    {unlockCourses.map((course) => (
                      <li className="study-plan-tag-list__item" key={course.courseId}>
                        <span>
                          {course.courseCode
                            ? `${course.courseCode} — ${course.courseTitle}`
                            : course.courseTitle}
                        </span>
                        <Button
                          disabled={isSavingExtras}
                          onClick={() =>
                            setUnlockCourses((current) =>
                              current.filter((item) => item.courseId !== course.courseId),
                            )
                          }
                          type="button"
                          variant="danger"
                        >
                          Usuń
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  className="field-trigger-button"
                  disabled={isSavingExtras}
                  id="studyPlanUnlockCoursesTrigger"
                  onClick={() => setIsUnlockCoursePickerOpen(true)}
                  type="button"
                >
                  Dodaj kurs
                </button>
              </div>
              <div className="entity-editor-actions">
                <Button disabled={isSavingExtras} onClick={() => void saveUnlockRules()} type="button">
                  Zapisz reguły
                </Button>
              </div>
            </section>
          ) : null}
        </>
      ) : null}

      {activeTab === "students" && canEditExtras ? (
        <>
          <section className="editor-section">
            <div className="editor-section-heading">
              <h3>Powiązane grupy studenckie</h3>
              <p className="editor-section-note">Grupy przypisane do tego planu studiów.</p>
            </div>

            {linkedGroups.length === 0 ? (
              <p className="study-plan-empty-hint">Brak powiązanych grup studenckich.</p>
            ) : (
              <ul className="study-plan-linked-groups">
                {linkedGroups.map((group) => (
                  <li className="study-plan-linked-groups__item" key={group.id}>
                    <div className="study-plan-linked-groups__content">
                      <strong>
                        {group.code} — {group.name}
                      </strong>
                      <span>
                        Semestr od: {group.fromSemesterNumber ?? "—"} · Aktualny:{" "}
                        {group.currentSemesterNumber ?? "—"} · Członkowie: {group.activeMemberCount}
                      </span>
                      {group.specialization ? <span>Specjalność: {group.specialization}</span> : null}
                    </div>
                    <Button
                      disabled={isSavingExtras}
                      onClick={() => void unlinkGroup(group.id)}
                      type="button"
                      variant="danger"
                    >
                      Odłącz
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            <div className="entity-editor-actions">
              <Button
                disabled={isSavingExtras}
                onClick={() => setIsGroupLinkModalOpen(true)}
                type="button"
                variant="secondary"
              >
                Powiąż grupę
              </Button>
            </div>
          </section>

          <section className="editor-section">
            <div className="editor-section-heading">
              <h3>Studenci{studentListCount > 0 ? ` (${studentListCount})` : ""}</h3>
              <p className="editor-section-note">
                Lista studentów przypisanych do planu (ręcznie, z grup lub przez zakup).
              </p>
            </div>

            <Input
              id="studyPlanAssignedStudentSearch"
              label="Szukaj na liście planu"
              onValueChange={setStudentSearchText}
              placeholder="Od 3 znaków: numer albumu, imię albo nazwisko"
              value={studentSearchText}
            />

            {isLoadingStudents && mergedStudents.length === 0 ? (
              <p className="study-plan-empty-hint">Ładowanie studentów...</p>
            ) : mergedStudents.length === 0 ? (
              <p className="study-plan-empty-hint">
                {studentSearchText.trim().length >= 3
                  ? "Brak studentów pasujących do filtra."
                  : "Brak przypisanych studentów."}
              </p>
            ) : (
              <>
                <ul className="study-plan-assignment-list">
                  {mergedStudents.map((student) => (
                    <li className="study-plan-assignment-list__item" key={`${student.studentProfileId}-${student.source}-${student.sourceLabel}`}>
                      <span>
                        <strong>{student.studentNumber}</strong> — {student.studentFullName}
                        <span className="study-plan-student-source">{student.sourceLabel}</span>
                      </span>
                      {student.source === STUDY_PLAN_STUDENT_SOURCE.manual ? (
                        <Button
                          disabled={isSavingExtras}
                          onClick={() => removeDisplayedStudent(student)}
                          type="button"
                          variant="danger"
                        >
                          Usuń
                        </Button>
                      ) : student.source === STUDY_PLAN_STUDENT_SOURCE.group ? (
                        <span className="study-plan-empty-hint">Usuń z grupy studentów</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                <Pagination
                  currentPage={studentPage}
                  onPageChange={setStudentPage}
                  pageSize={DEFAULT_PAGE_SIZE}
                  totalItems={studentTotalCount}
                  totalPages={Math.max(1, studentTotalPages)}
                />
              </>
            )}

            <div className="entity-editor-actions">
              <Button
                disabled={isSavingExtras}
                onClick={() => setIsStudentPickerOpen(true)}
                type="button"
                variant="secondary"
              >
                Dodaj studenta
              </Button>
              <Button disabled={isSavingExtras} onClick={() => void saveStudents()} type="button">
                Zapisz studentów
              </Button>
              <Button disabled={isSavingExtras} onClick={() => void syncEnrollments()} type="button" variant="secondary">
                Synchronizuj zapisy
              </Button>
            </div>
          </section>
        </>
      ) : null}

      {activeTab === "tuition" && formState.id ? (
        <StudyPlanTuitionRates studyPlanId={formState.id} />
      ) : null}

      {activeTab !== "details" && !canEditExtras ? (
        <div className="empty-box">Zapisz plan (Dane planu), aby edytować program, studentów i stawki czesnego.</div>
      ) : null}

      <SubjectPickerModal
        isOpen={subjectPickerRowIndex !== null}
        onClose={() => setSubjectPickerRowIndex(null)}
        onSelectSubject={(subject: SubjectListItem | null) => {
          if (!subject || subjectPickerRowIndex === null) {
            return;
          }

          const rowIndex = subjectPickerRowIndex;
          setDraftItems((current) =>
            current.map((row, index) =>
              index === rowIndex
                ? {
                    ...row,
                    subjectId: subject.id,
                    subjectCode: subject.code,
                    subjectTitle: subject.title,
                    ects: null,
                  }
                : row,
            ),
          );
        }}
        selectedSubjectId={
          subjectPickerRowIndex !== null
            ? String(draftItems[subjectPickerRowIndex]?.subjectId || "")
            : ""
        }
      />

      <CoursePickerModal
        allowClear
        isOpen={coursePickerRowIndex !== null}
        onClose={() => setCoursePickerRowIndex(null)}
        onSelectCourse={(course: CourseListItem | null) => {
          if (coursePickerRowIndex === null) {
            return;
          }

          const rowIndex = coursePickerRowIndex;
          setDraftItems((current) =>
            current.map((row, index) =>
              index === rowIndex
                ? {
                    ...row,
                    courseId: course?.id ?? null,
                    courseTitle: course ? `${course.subjectTitle} (${course.code})` : null,
                    courseSemesterId: course?.semesterId ?? null,
                    courseSemesterName: course?.semesterName ?? null,
                  }
                : row,
            ),
          );
        }}
        selectedCourseId={
          coursePickerRowIndex !== null
            ? String(draftItems[coursePickerRowIndex]?.courseId || "")
            : ""
        }
        subjectId={
          coursePickerRowIndex !== null
            ? draftItems[coursePickerRowIndex]?.subjectId || undefined
            : undefined
        }
      />

      <CoursePickerModal
        isOpen={isUnlockCoursePickerOpen}
        onClose={() => setIsUnlockCoursePickerOpen(false)}
        onSelectCourse={(course: CourseListItem | null) => {
          if (!course || unlockCourses.some((item) => item.courseId === course.id)) {
            return;
          }

          setUnlockCourses((current) => [
            ...current,
            {
              courseId: course.id,
              courseTitle: course.subjectTitle,
              courseCode: course.code,
            },
          ]);
        }}
        selectedCourseId=""
      />

      <StudyPlanSpecializationPickerModal
        isOpen={isSpecializationModalOpen}
        onApply={onUpdateSpecializations}
        onClose={() => setIsSpecializationModalOpen(false)}
        selectedSpecializationIds={formState.specializationIds}
        specializations={specializations}
      />

      <StudyPlanStudentPickerModal
        excludeStudentProfileIds={assignedStudentIds}
        excludeStudyPlanId={formState.id}
        isOpen={isStudentPickerOpen}
        onClose={() => setIsStudentPickerOpen(false)}
        onSelectStudent={addStudent}
        selectedStudentProfileId={null}
      />

      <StudyPlanStudentGroupLinkModal
        excludeStudyPlanId={formState.id}
        isOpen={isGroupLinkModalOpen}
        onClose={() => setIsGroupLinkModalOpen(false)}
        onSelectGroupId={(groupId) => void linkGroup(groupId)}
        selectedGroupId={null}
      />

      <div className="entity-editor-actions">
        <Button disabled={isSaving} onClick={onSave} type="button">
          Zapisz plan
        </Button>
        <Button onClick={onCancel} type="button" variant="secondary">
          Anuluj
        </Button>
        {!isCreating && formState.id ? (
          <Button onClick={onDelete} type="button" variant="danger">
            Usuń
          </Button>
        ) : null}
      </div>
    </div>
  );
}
