import { apiRequest } from '@/api';

export type MyCourseListDelivery = {
  id: number;
  formName: string;
  sortOrder?: number;
};

export type MyCourseListItem = {
  enrollmentId: number;
  courseId: number;
  title: string;
  code?: string;
  categoryName: string;
  imageUrl: string | null;
  durationMinutes: number;
  status: number;
  statusLabel: string;
  activatedAt: string;
  progressPercentage: number;
  semesterId?: number | null;
  deliveries?: MyCourseListDelivery[];
};

export type MyCourseDelivery = {
  id: number;
  formName: string;
  durationMinutes: number;
  sortOrder: number;
  lecturers: { lecturerId: number; lecturerFullName: string }[];
};

export type MyCourseDetail = {
  enrollmentId: number;
  courseId: number;
  title: string;
  code: string;
  subjectTitle: string;
  semesterName: string;
  categoryName: string;
  description: string;
  durationMinutes: number;
  status: number;
  statusLabel: string;
  activatedAt: string;
  progressPercentage: number;
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  hasSyllabus?: boolean;
  deliveries: MyCourseDelivery[];
};

export type StudentCourseMeetingListItem = {
  id: number;
  courseDeliveryId: number;
  formName: string;
  startAt: string;
  endAt: string;
  roomName: string;
  lecturerFullName: string;
  meetingStatus: number;
  topic: string;
  myAttendanceStatus: 0 | 1 | 2 | null;
  myAttendanceNotes: string | null;
};

export type StudentCourseMeetingDetail = StudentCourseMeetingListItem & {
  courseId: number;
  courseCode: string;
  courseTitle: string;
  deliveryModeName: string;
  notes: string | null;
};

export type StudentCourseAttendanceStats = {
  meetingsCount: number;
  presentCount: number;
  absenceCount: number;
  excusedCount: number;
  unmarkedCount: number;
};

export type StudentTaskSubmissionStatus = 0 | 1 | 2;

export type StudentCourseTaskListItem = {
  id: number;
  courseId: number;
  courseTitle: string;
  courseCode: string;
  courseDeliveryId: number;
  formName: string;
  title: string;
  dueDate: string | null;
  hasAttachment: boolean;
  submissionStatus: StudentTaskSubmissionStatus;
  isPassed: boolean | null;
  earnedPoints: number | null;
  maxPoints: number | null;
  submittedAt: string | null;
  gradedAt: string | null;
};

export type StudentCourseTaskDetail = StudentCourseTaskListItem & {
  content: string | null;
  attachmentFileName: string | null;
  attachmentUrl: string | null;
  mySubmission: {
    id: number;
    textContent: string | null;
    attachments: { id: number; attachmentFileName: string; attachmentUrl: string }[];
    submittedAt: string | null;
    isLate: boolean;
    earnedPoints: number | null;
    feedback: string | null;
    isPassed: boolean | null;
    gradedAt: string | null;
  } | null;
};

export type StudentCourseTestListItem = {
  id: number;
  courseId: number;
  courseTitle: string;
  courseCode: string;
  courseDeliveryId: number | null;
  formName: string;
  title: string;
  dueDate: string | null;
  sortOrder: number;
  hasAttachment: boolean;
};

export type StudentCourseTestDetail = StudentCourseTestListItem & {
  content: string | null;
  attachmentFileName: string | null;
  attachmentUrl: string | null;
};

export type MyEnrollmentGradeStats = {
  componentsCount: number;
  totalEarned: number;
  totalMax: number;
  percentage: number;
  finalGrade: number;
  subjectEcts: number | null;
};

export type MyEnrollmentGradeSummary = {
  totalEarned: number;
  totalMax: number;
  percentage: number;
  finalGrade: number | null;
  subjectEcts: number | null;
};

export type MyEnrollmentGrades = {
  courseId: number;
  courseDeliveryId: number;
  formName: string;
  components: {
    id: number;
    title: string;
    maxPoints: number;
    componentType: number;
    myEarnedPoints: number | null;
    isFromTask: boolean;
  }[];
  summary: MyEnrollmentGradeSummary;
};

export type MyProgramSemester = {
  semesterNumber: number;
  label: string;
  academicSemesterId: number | null;
  academicSemesterLabel: string | null;
  academicYearStart: number;
  academicYearEnd: number;
  academicSemesterType: number;
};

export type MyAcademicSemester = {
  id: number;
  name: string;
  type: number;
  academicYearStart: number;
  academicYearEnd: number;
  isCurrent: boolean;
  startDate?: string;
  endDate?: string;
};

export type MyCoursesContext = {
  studyPlans: MyStudyPlanListItem[];
  defaultProgramSemesterNumber: number | null;
  programSemesters: MyProgramSemester[];
  shopAcademicSemesters: MyAcademicSemester[];
  defaultShopAcademicSemesterId?: number | null;
  academicSemesters: MyAcademicSemester[];
  defaultAcademicSemesterId?: number | null;
  selectedPlanFieldOfStudy?: string;
  selectedPlanSpecializations?: string;
};

export type MyEnrollmentFinalGradeListItem = {
  courseId: number;
  courseTitle: string;
  courseCode: string;
  semesterName: string;
  programSemesterNumber: number;
  subjectEcts: number | null;
  mainLecturerFullName: string | null;
  finalGradeValue: number | null;
  gradeLabel: string | null;
  gradeDisplay: string | null;
  issuedAt: string | null;
  isIssued: boolean;
};

export type MyStudyPlanListItem = {
  id: number;
  type: number;
  name: string;
  code: string;
  badgeLabel: string;
  isPrimary: boolean;
  source: number;
  displayLabel: string;
};

export type MyStudyPlanDetail = {
  id: number;
  type: number;
  name: string;
  code: string;
  badgeLabel: string;
  universityName: string;
  semesterCount: number;
  fieldOfStudy: string;
  studyForm: string;
  studyType: string;
  language: string;
  studyYearsStart: number | null;
  studyYearsEnd: number | null;
  facultyName: string;
  specializations: string;
  advisorFullName: string | null;
  currentStudentYear: number | null;
  semesters: { semesterNumber: number; label: string; itemsCount?: number }[];
};

export type MyStudyPlanSemesterDetail = {
  planId: number;
  semesterNumber: number;
  label: string;
  items: {
    id: number;
    subjectId: number;
    title: string;
    code: string;
    ects: number | null;
    language: string;
    courseId: number | null;
    enrollmentStatus: string | null;
    hoursBreakdown: { formName: string; hours: number }[];
  }[];
};
