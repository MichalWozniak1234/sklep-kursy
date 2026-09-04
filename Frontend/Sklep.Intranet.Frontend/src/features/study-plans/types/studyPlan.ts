export interface StudyPlanListItem {
  id: number;
  type: number;
  typeLabel: string;
  name: string;
  code: string;
  isActive: boolean;
  semesterCount: number;
  assignedStudentsCount: number;
  badgeLabel: string;
}

export interface StudyPlanItemHour {
  id: number;
  courseDeliveryFormId: number;
  courseDeliveryFormName: string;
  hours: number;
}

export interface StudyPlanItem {
  id: number;
  subjectId: number;
  subjectCode: string;
  subjectTitle: string;
  courseId: number | null;
  courseTitle: string | null;
  courseSemesterId?: number | null;
  courseSemesterName?: string | null;
  sortOrder: number;
  language: string;
  ectsOverride: number | null;
  ects: number | null;
  hours: StudyPlanItemHour[];
}

export interface StudyPlanSemester {
  id: number;
  semesterNumber: number;
  name: string | null;
  items: StudyPlanItem[];
}

export interface StudyPlanUnlockRule {
  id: number;
  courseId: number;
  courseTitle: string;
  courseCode: string;
}

export interface StudyPlanStudentAssignment {
  studentProfileId: number;
  studentFullName: string;
  studentNumber: string;
  isPrimary: boolean;
  source: number;
  sourceLabel: string;
  sourceGroupId: number | null;
  sourceGroupCode: string;
  assignedAt: string;
}

export interface StudyPlan extends StudyPlanListItem {
  sortOrder: number;
  universityId: number | null;
  universityName: string;
  fieldOfStudyId: number | null;
  fieldOfStudy: string;
  deliveryModeId: number | null;
  studyForm: string;
  studyTypeId: number | null;
  studyType: string;
  studyLanguageId: number | null;
  language: string;
  studyYearsStart: number | null;
  studyYearsEnd: number | null;
  firstSemesterType: number;
  facultyId: number | null;
  facultyName: string;
  specializationIds: number[];
  specializations: string;
  advisorWorkerId: number | null;
  advisorFullName: string;
  semesters: StudyPlanSemester[];
  unlockRules: StudyPlanUnlockRule[];
  students: StudyPlanStudentAssignment[];
}

export interface CreateStudyPlanRequest {
  type: number;
  name: string;
  code: string;
  isActive: boolean;
  sortOrder: number;
  semesterCount: number;
  badgeLabel: string;
  universityId: number | null;
  fieldOfStudyId: number | null;
  deliveryModeId: number | null;
  studyTypeId: number | null;
  studyLanguageId: number | null;
  studyYearsStart: number | null;
  studyYearsEnd: number | null;
  firstSemesterType: number;
  facultyId: number | null;
  specializationIds: number[];
  advisorWorkerId: number | null;
}

export interface UpdateStudyPlanRequest extends CreateStudyPlanRequest {
  id: number;
}

export interface StudyPlanItemHourRequest {
  courseDeliveryFormId: number;
  hours: number;
}

export interface StudyPlanItemRequest {
  subjectId: number;
  courseId: number | null;
  sortOrder: number;
  language: string;
  ectsOverride: number | null;
  hours: StudyPlanItemHourRequest[];
}

export interface UpdateStudyPlanSemesterItemsRequest {
  studyPlanId: number;
  semesterNumber: number;
  items: StudyPlanItemRequest[];
}

export interface UpdateStudyPlanUnlockRulesRequest {
  studyPlanId: number;
  courseIds: number[];
}

export interface AssignStudentsToStudyPlanRequest {
  studyPlanId: number;
  studentProfileIds: number[];
  removedStudentProfileIds?: number[];
  primaryStudentProfileId: number | null;
}

export interface StudyPlanDictionaryOption {
  id: number;
  name: string;
}
