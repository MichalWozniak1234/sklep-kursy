export interface CourseGroupStudentGroupItem {
  id: number;
  courseGroupId: number;
  studentGroupId: number;
  studentGroupCode: string;
  studentGroupName: string;
}

export interface CourseGroupMemberListItem {
  id: number;
  courseGroupId: number;
  courseGroupName: string;
  studentProfileId: number | null;
  studentNumber: string;
  userId: string;
  studentFullName: string;
  studentEmail: string;
  enrollmentId: number | null;
  hasEnrollment: boolean;
  isActive: boolean;
  source: number;
  importedFromStudentGroup: boolean;
  excludedFromStudentGroupSync: boolean;
  sourceLabel: string;
}

export interface CourseGroupListItem {
  id: number;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  name: string;
  studentGroupIds: number[];
  studentProfileIds: number[];
  studentGroupCount: number;
  memberCount: number;
  activeMemberCount: number;
  isActive: boolean;
}

export interface CourseGroup {
  id: number;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  name: string;
  isActive: boolean;
  studentGroups: CourseGroupStudentGroupItem[];
  members: CourseGroupMemberListItem[];
}

export interface CourseGroupMemberPickerItem {
  studentProfileId: number | null;
  userId: string;
  studentNumber: string;
  studentFullName: string;
  studentEmail: string;
  enrollmentId: number | null;
  hasEnrollmentForCourse: boolean;
  isAlreadyInCourseGroup: boolean;
  source: string;
}

export interface CreateCourseGroupRequest {
  courseId: number;
  name: string;
  isActive: boolean;
  studentGroupIds: number[];
  memberStudentProfileIds: number[];
  memberUserIds: string[];
  excludedStudentGroupMemberStudentProfileIds: number[];
  excludedStudentGroupMemberUserIds: string[];
}

export interface UpdateCourseGroupRequest extends CreateCourseGroupRequest {
  id: number;
}

export interface AddCourseGroupMemberRequest {
  studentProfileId: number | null;
  userId: string;
  enrollmentId: number | null;
  importedFromStudentGroup: boolean;
}

export interface ImportCourseGroupMembersRequest {
  studentGroupId: number;
}
