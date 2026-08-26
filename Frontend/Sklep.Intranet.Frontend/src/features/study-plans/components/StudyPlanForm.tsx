import { useEffect, useMemo, useState } from "react";
import MultiSelect from "@/components/ui/MultiSelect";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { courseApi } from "@/features/courses/api/courseApi";
import type { CourseListItem } from "@/features/courses/types/course";
import { studentApi } from "@/features/students/api/studentApi";
import type { StudentPickerItem } from "@/features/students/types/student";
import { subjectApi } from "@/features/subjects/api/subjectApi";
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

type StudyPlanTab = "details" | "program" | "students" | "tuition";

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
  const [subjects, setSubjects] = useState<SubjectListItem[]>([]);
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [students, setStudents] = useState<StudentPickerItem[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [unlockCourseIds, setUnlockCourseIds] = useState<number[]>([]);
  const [draftItems, setDraftItems] = useState<StudyPlanItem[]>([]);
  const [isSavingExtras, setIsSavingExtras] = useState(false);
  const [linkedGroups, setLinkedGroups] = useState<StudentGroupListItem[]>([]);
  const [allStudentGroups, setAllStudentGroups] = useState<StudentGroupListItem[]>([]);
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

  useEffect(() => {
    void Promise.all([
      subjectApi.getSubjectList(),
      courseApi.getCourseList(),
      studentApi.getStudentPickerItems(),
      universityApi.getAllUniversities(),
      fieldOfStudyApi.getAllFieldOfStudies(),
      deliveryModeApi.getAllDeliveryModes(),
      studyTypeApi.getAllStudyTypes(),
      studyLanguageApi.getAllStudyLanguages(),
      facultyApi.getAllFaculties(),
      specializationApi.getAllSpecializations(),
      semesterApi.getAllSemesters(),
    ]).then(([subjectList, courseList, studentList, universityList, fieldList, modeList, typeList, languageList, facultyList, specializationList, semesterList]) => {
      setSubjects(subjectList);
      setCourses(courseList);
      setStudents(studentList);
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
    if (!formState.id && activeTab !== "details") {
      setActiveTab("details");
    }
  }, [activeTab, formState.id]);

  useEffect(() => {
    if (!selectedPlanDetails) {
      setDraftItems([]);
      setSelectedStudentIds([]);
      setUnlockCourseIds([]);
      return;
    }

    const semester = selectedPlanDetails.semesters.find(
      (item) => item.semesterNumber === Number(activeSemester),
    );
    setDraftItems(semester?.items ?? []);
    setSelectedStudentIds(
      selectedPlanDetails.students
        .filter((student) => student.source === STUDY_PLAN_STUDENT_SOURCE.manual)
        .map((student) => student.studentProfileId),
    );
    setUnlockCourseIds(selectedPlanDetails.unlockRules.map((rule) => rule.courseId));
  }, [selectedPlanDetails, activeSemester]);

  useEffect(() => {
    if (!formState.id) {
      setLinkedGroups([]);
      setAllStudentGroups([]);
      return;
    }

    let cancelled = false;

    void studentGroupApi
      .getStudentGroupList()
      .then((groups) => {
        if (!cancelled) {
          setAllStudentGroups(groups);
          setLinkedGroups(groups.filter((group) => group.studyPlanId === formState.id));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLinkedGroups([]);
          setAllStudentGroups([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [formState.id, selectedPlanDetails]);

  async function reloadLinkedGroups() {
    if (!formState.id) {
      return;
    }

    const groups = await studentGroupApi.getStudentGroupList();
    setAllStudentGroups(groups);
    setLinkedGroups(groups.filter((group) => group.studyPlanId === formState.id));
  }

  function reportExtrasError(error: unknown, fallback: string) {
    onExtrasError?.(getStudyPlansApiErrorMessage(error, fallback));
  }

  const displayedStudents: StudyPlanStudentAssignment[] = selectedPlanDetails?.students ?? [];

  const mergedStudents = useMemo(() => {
    const pendingStudents: StudyPlanStudentAssignment[] = selectedStudentIds
      .filter((studentId) => !displayedStudents.some((student) => student.studentProfileId === studentId))
      .map((studentId) => {
        const student = students.find((item) => item.id === studentId);
        return {
          studentProfileId: studentId,
          studentFullName: student?.fullName ?? `Student #${studentId}`,
          studentNumber: student?.studentNumber ?? "",
          isPrimary: false,
          source: STUDY_PLAN_STUDENT_SOURCE.manual,
          sourceLabel: "Ręcznie (do zapisu)",
          sourceGroupId: null,
          sourceGroupCode: "",
          assignedAt: "",
        };
      });

    return [...displayedStudents, ...pendingStudents];
  }, [displayedStudents, selectedStudentIds, students]);

  if (!isCreating && !selectedPlanDetails && !formState.id) {
    return <div className="empty-box">Wybierz plan z listy.</div>;
  }

  const studyYearsStart = Number(formState.studyYearsStart || 0);
  const programSemesterNumber = Number(activeSemester);
  const firstSemesterType = Number(formState.firstSemesterType || 0);
  const isShopPlan = formState.type === "2";
  const semesterCount = Math.max(Number(formState.semesterCount || 1), 1);
  const canEditExtras = Boolean(formState.id && !isLoadingDetails);
  const availableGroupsToLink = allStudentGroups.filter(
    (group) => group.studyPlanId !== formState.id,
  );
  const assignedStudentIds = new Set([
    ...displayedStudents.map((student) => student.studentProfileId),
    ...selectedStudentIds,
  ]);
  const availableStudentsToAdd = students.filter((student) => !assignedStudentIds.has(student.id));

  const selectedSpecializationLabels = formState.specializationIds
    .map((id) => specializations.find((item) => String(item.id) === id)?.name)
    .filter((name): name is string => Boolean(name));
  const specializationTriggerLabel =
    selectedSpecializationLabels.length === 0
      ? "Wybierz specjalności..."
      : selectedSpecializationLabels.join(", ");

  const unlockCourseOptions = courses.map((course) => ({
    value: String(course.id),
    label: `${course.subjectTitle} (${course.code})`,
  }));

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
        courseIds: unlockCourseIds,
      });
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
        studentProfileIds: selectedStudentIds,
        primaryStudentProfileId: null,
      });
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
      await onRefreshDetails();
    } catch (error) {
      reportExtrasError(error, "Nie udało się odłączyć grupy studenckiej.");
    } finally {
      setIsSavingExtras(false);
    }
  }

  function addStudent(studentId: number) {
    if (!studentId || selectedStudentIds.includes(studentId)) {
      return;
    }

    setSelectedStudentIds((current) => [...current, studentId]);
  }

  function removeStudent(studentProfileId: number) {
    setSelectedStudentIds((current) => current.filter((id) => id !== studentProfileId));
  }

  function removeDisplayedStudent(student: StudyPlanStudentAssignment) {
    if (student.source !== STUDY_PLAN_STUDENT_SOURCE.manual) {
      onExtrasError?.("Studentów z grupy usuń w module Grupy studentów.");
      return;
    }

    removeStudent(student.studentProfileId);
  }

  function removeDraftItem(index: number) {
    setDraftItems((current) => current.filter((_, rowIndex) => rowIndex !== index));
  }

  function addDraftItem() {
    const firstSubject = subjects[0];
    if (!firstSubject) return;
    setDraftItems((current) => [
      ...current,
      {
        id: 0,
        subjectId: firstSubject.id,
        subjectCode: firstSubject.code,
        subjectTitle: firstSubject.title,
        courseId: null,
        courseTitle: null,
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
            disabled={tab.key !== "details" && !formState.id}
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
              {draftItems.map((item, index) => {
                const selectedCourse = item.courseId
                  ? courses.find((course) => course.id === item.courseId)
                  : undefined;
                const courseSemesterMismatch =
                  selectedCourse && studyYearsStart > 0
                    ? buildCourseSemesterMismatchMessage(
                        selectedCourse.semesterId,
                        selectedCourse.semesterName,
                        studyYearsStart,
                        programSemesterNumber,
                        semesters,
                        firstSemesterType,
                      )
                    : null;

                return (
                <div className="study-plan-item-row" key={`${item.id}-${index}`}>
                  <Select
                    id={`studyPlanItemSubject-${index}`}
                    label="Przedmiot"
                    onValueChange={(value) => {
                      const subjectId = Number(value);
                      const subject = subjects.find((s) => s.id === subjectId);
                      setDraftItems((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index
                            ? {
                                ...row,
                                subjectId,
                                subjectCode: subject?.code ?? "",
                                subjectTitle: subject?.title ?? "",
                                ects: null,
                              }
                            : row,
                        ),
                      );
                    }}
                    value={String(item.subjectId)}
                  >
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.code} — {subject.title}
                      </option>
                    ))}
                  </Select>
                  <Select
                    id={`studyPlanItemCourse-${index}`}
                    label="Kurs"
                    onValueChange={(value) => {
                      const courseId = value ? Number(value) : null;
                      setDraftItems((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, courseId } : row,
                        ),
                      );
                    }}
                    value={item.courseId ? String(item.courseId) : ""}
                  >
                    <option value="">Kurs (opcjonalnie)</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.subjectTitle} ({course.code})
                      </option>
                    ))}
                  </Select>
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
              })}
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
              <MultiSelect
                id="studyPlanUnlockCourses"
                label="Kursy odblokowujące plan"
                options={unlockCourseOptions}
                placeholder="Wybierz kursy"
                selectedValues={unlockCourseIds.map(String)}
                onChange={(values) => setUnlockCourseIds(values.map(Number))}
              />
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
                disabled={isSavingExtras || availableGroupsToLink.length === 0}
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
              <h3>Studenci</h3>
              <p className="editor-section-note">
                Lista studentów przypisanych do planu (ręcznie, z grup lub przez zakup).
              </p>
            </div>

            {mergedStudents.length === 0 ? (
              <p className="study-plan-empty-hint">Brak przypisanych studentów.</p>
            ) : (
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
            )}

            <div className="entity-editor-actions">
              <Button
                disabled={isSavingExtras || availableStudentsToAdd.length === 0}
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
        <div className="empty-box">Zapisz plan, aby edytować program i studentów.</div>
      ) : null}

      <StudyPlanSpecializationPickerModal
        isOpen={isSpecializationModalOpen}
        onApply={onUpdateSpecializations}
        onClose={() => setIsSpecializationModalOpen(false)}
        selectedSpecializationIds={formState.specializationIds}
        specializations={specializations}
      />

      <StudyPlanStudentPickerModal
        isOpen={isStudentPickerOpen}
        onClose={() => setIsStudentPickerOpen(false)}
        onSelectStudentProfileId={addStudent}
        selectedStudentProfileId={null}
        students={availableStudentsToAdd}
      />

      <StudyPlanStudentGroupLinkModal
        groups={availableGroupsToLink}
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
