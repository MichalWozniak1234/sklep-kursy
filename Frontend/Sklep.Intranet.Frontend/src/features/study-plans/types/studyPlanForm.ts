export interface StudyPlanFormState {
  id: number | null;
  type: string;
  name: string;
  code: string;
  isActive: string;
  sortOrder: string;
  semesterCount: string;
  badgeLabel: string;
  universityId: string;
  fieldOfStudyId: string;
  deliveryModeId: string;
  studyTypeId: string;
  studyLanguageId: string;
  studyYearsStart: string;
  studyYearsEnd: string;
  firstSemesterType: string;
  facultyId: string;
  specializationIds: string[];
  advisorWorkerId: string;
}

export type EditableStudyPlanField = keyof Omit<StudyPlanFormState, "id" | "specializationIds">;

export type StudyPlanSortKey = "id" | "name" | "code" | "type" | "semesterCount";

export const numericStudyPlanSortKeys: StudyPlanSortKey[] = ["id", "type", "semesterCount"];

export const emptyStudyPlanFormState: StudyPlanFormState = {
  id: null,
  type: "1",
  name: "",
  code: "",
  isActive: "true",
  sortOrder: "0",
  semesterCount: "1",
  badgeLabel: "",
  universityId: "",
  fieldOfStudyId: "",
  deliveryModeId: "",
  studyTypeId: "",
  studyLanguageId: "",
  studyYearsStart: "",
  studyYearsEnd: "",
  firstSemesterType: "0",
  facultyId: "",
  specializationIds: [],
  advisorWorkerId: "",
};

export const STUDY_PLAN_STUDENT_SOURCE = {
  manual: 1,
  purchase: 2,
  group: 3,
} as const;
