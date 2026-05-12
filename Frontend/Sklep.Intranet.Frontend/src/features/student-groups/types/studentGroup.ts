export interface StudentGroupListItem {
  id: number;
  code: string;
  name: string;
  currentSemesterNumber: number | null;
  memberCount: number;
  activeMemberCount: number;
  isActive: boolean;
}

export interface StudentGroupMemberListItem {
  id: number;
  studentGroupId: number;
  studentGroupCode: string;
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
  members: StudentGroupMemberListItem[];
}

export interface StudentGroupMemberPickerItem {
  userId: string;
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
}

export interface UpdateStudentGroupRequest extends CreateStudentGroupRequest {
  id: number;
}

export interface AddStudentGroupMemberRequest {
  userId: string;
  joinedAt: string | null;
  notes: string;
}
