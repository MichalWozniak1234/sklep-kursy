export interface WorkerFormState {
  id: number | null;
  firstName: string;
  lastName: string;
  contactEmail: string;
  contactPhone: string;
  departmentId: string;
  jobPositionId: string;
  status: string;
  employeeNumber: string;
  notes: string;
  institutionalEmail: string;
  hasPortalAccount: boolean;
  portalFunctionIds: string[];
}

export interface WorkerFiltersState {
  searchText: string;
  firstNameText: string;
  lastNameText: string;
  departmentId: string;
}

export type WorkerSortKey =
  | "id"
  | "firstName"
  | "lastName"
  | "contactEmail"
  | "departmentName"
  | "jobPositionName"
  | "fullName"
  | "institutionalEmail"
  | "hasPortalAccount";
export type WorkerSortDirection = "asc" | "desc";
export type EditableWorkerField = Exclude<
  keyof WorkerFormState,
  "id" | "institutionalEmail" | "hasPortalAccount" | "portalFunctionIds"
>;

export const emptyWorkerFormState: WorkerFormState = {
  id: null,
  firstName: "",
  lastName: "",
  contactEmail: "",
  contactPhone: "",
  departmentId: "",
  jobPositionId: "",
  status: "0",
  employeeNumber: "",
  notes: "",
  institutionalEmail: "",
  hasPortalAccount: false,
  portalFunctionIds: [],
};

export const initialWorkerFiltersState: WorkerFiltersState = {
  searchText: "",
  firstNameText: "",
  lastNameText: "",
  departmentId: "",
};

export const numericWorkerSortKeys: WorkerSortKey[] = ["id", "hasPortalAccount"];
