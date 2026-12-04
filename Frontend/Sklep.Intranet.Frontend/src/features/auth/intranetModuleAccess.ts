export const INTRANET_ACCESS_ROLES = ["Admin", "BackofficeOperator", "Kadry"] as const;

export type IntranetModulePageKey =
  | "subjects"
  | "courses"
  | "course-image-library"
  | "students"
  | "student-groups"
  | "course-groups"
  | "course-delivery-forms"
  | "delivery-modes"
  | "universities"
  | "field-of-studies"
  | "study-languages"
  | "study-types"
  | "faculties"
  | "specializations"
  | "categories"
  | "departments"
  | "job-positions"
  | "lecturer-titles"
  | "lecturers"
  | "workers"
  | "buyers"
  | "users"
  | "orders"
  | "order-items"
  | "payments"
  | "enrollments"
  | "rooms"
  | "schedule-holidays"
  | "schedule-standard-blocks"
  | "schedule"
  | "semesters"
  | "study-plans"
  | "system-parameters"
  | "syllabus-template";

const adminModules: IntranetModulePageKey[] = [
  "subjects",
  "courses",
  "course-image-library",
  "students",
  "student-groups",
  "course-groups",
  "course-delivery-forms",
  "delivery-modes",
  "universities",
  "field-of-studies",
  "study-languages",
  "study-types",
  "faculties",
  "specializations",
  "categories",
  "departments",
  "job-positions",
  "lecturer-titles",
  "lecturers",
  "workers",
  "users",
  "rooms",
  "schedule",
  "schedule-holidays",
  "schedule-standard-blocks",
  "semesters",
  "study-plans",
  "system-parameters",
  "syllabus-template",
];

const salesModules: IntranetModulePageKey[] = [
  "buyers",
  "orders",
  "order-items",
  "payments",
  "enrollments",
];

const ROLE_MODULE_MAP: Record<string, IntranetModulePageKey[]> = {
  Admin: [...adminModules, ...salesModules],
  BackofficeOperator: salesModules,
  Kadry: ["workers"],
};

export function getAccessibleModuleKeysForRoles(roles: string[]): IntranetModulePageKey[] {
  const modules = new Set<IntranetModulePageKey>();

  for (const role of roles) {
    const roleModules = ROLE_MODULE_MAP[role];
    if (!roleModules) {
      continue;
    }

    for (const moduleKey of roleModules) {
      modules.add(moduleKey);
    }
  }

  return [...modules];
}

export function canEditWorkerHrData(roles: string[]) {
  return roles.includes("Admin");
}

export function canAssignPortalFunctions(roles: string[]) {
  return roles.includes("Admin") || roles.includes("Kadry");
}
