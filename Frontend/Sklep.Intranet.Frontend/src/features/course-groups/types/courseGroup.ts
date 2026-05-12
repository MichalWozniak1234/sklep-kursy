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
  userId: string;
  studentFullName: string;
  studentEmail: string;
  enrollmentId: number | null;
  hasEnrollment: boolean;
  isActive: boolean;
  importedFromStudentGroup: boolean;
}

export interface CourseGroupListItem {
  id: number;
  courseId: number;
  courseCode: string;
  courseTitle: string;
  name: string;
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
  userId: string;
  studentFullName: string;
  studentEmail: string;
  enrollmentId: number | null;
  hasEnrollmentForCourse: boolean;
  isAlreadyInCourseGroup: boolean;
}

export interface CreateCourseGroupRequest {
  courseId: number;
  name: string;
  isActive: boolean;
  studentGroupIds: number[];
}

export interface UpdateCourseGroupRequest extends CreateCourseGroupRequest {
  id: number;
}

export interface AddCourseGroupMemberRequest {
  userId: string;
  enrollmentId: number | null;
  importedFromStudentGroup: boolean;
}

export interface ImportCourseGroupMembersRequest {
  studentGroupId: number;
}
