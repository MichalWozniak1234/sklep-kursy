export interface StudentGroupListItem {
  id: number;
  code: string;
  name: string;
  currentSemesterNumber: number | null;
  memberCount: number;
  activeMemberCount: number;
  isActive: boolean;
  studyPlanId: number | null;
  studyPlanName: string;
  fromSemesterNumber: number | null;
  specializationId: number | null;
  specialization: string;
}

export interface StudentGroupMemberListItem {
  id: number;
  studentGroupId: number;
  studentGroupCode: string;
  studentProfileId: number | null;
  studentNumber: string;
  userId: string;
  studentFullName: string;
  studentEmail: string;
  isActive: boolean;
  joinedAt: string;
  leftAt: string | null;
  notes: string;
}

export interface StudentGroup {
  id: number;
  code: string;
  name: string;
  isActive: boolean;
  currentSemesterNumber: number | null;
  notes: string;
  studyPlanId: number | null;
  studyPlanName: string;
  studyPlanCode: string;
  fromSemesterNumber: number | null;
  specializationId: number | null;
  specialization: string;
  members: StudentGroupMemberListItem[];
}

export interface StudentGroupMemberPickerItem {
  studentProfileId: number;
  userId: string;
  studentNumber: string;
  studentFullName: string;
  studentEmail: string;
  isAlreadyInGroup: boolean;
}

export interface CreateStudentGroupRequest {
  code: string;
  name: string;
  isActive: boolean;
  currentSemesterNumber: number | null;
  notes: string;
  studyPlanId: number | null;
  fromSemesterNumber: number | null;
  specializationId: number | null;
  memberStudentProfileIds: number[];
  memberUserIds: string[];
  removedMemberIds: number[];
}

export interface UpdateStudentGroupRequest extends CreateStudentGroupRequest {
  id: number;
}

export interface AddStudentGroupMemberRequest {
  studentProfileId: number | null;
  userId: string;
  joinedAt: string | null;
  notes: string;
}
