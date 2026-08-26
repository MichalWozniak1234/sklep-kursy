export const SyllabusSectionKind = {
  EctsBreakdown: 0,
  RichText: 1,
  LiteratureList: 2,
  LearningOutcomes: 3,
  ProgramContent: 4,
  TeachingMethods: 5,
  TeachingTools: 6,
  Assessment: 7,
  CustomRichText: 8,
} as const;

export type SyllabusSectionKind = (typeof SyllabusSectionKind)[keyof typeof SyllabusSectionKind];

export interface GradingScaleBand {
  id: number;
  pointsFrom: number;
  pointsTo: number;
  gradeValue: number;
  shortLabel: string;
  ectsEquivalent: string;
  nluEquivalent: string;
  sortOrder: number;
}

export interface SyllabusEctsRow {
  activity: string;
  hours: number;
}

export interface SyllabusEctsContent {
  moduleLabel: string;
  rows: SyllabusEctsRow[];
  notes: string;
}

export interface SyllabusRichTextContent {
  html: string;
}

export interface SyllabusLiteratureContent {
  items: string[];
}

export interface SyllabusOutcomeItem {
  code: string;
  description: string;
}

export interface SyllabusOutcomesContent {
  items: SyllabusOutcomeItem[];
}

export interface SyllabusProgramContentRow {
  code: string;
  description: string;
  contents: string[];
}

export interface SyllabusProgramContent {
  rows: SyllabusProgramContentRow[];
  topics: string[];
}

export interface SyllabusMethodDefinition {
  name: string;
  html: string;
}

export interface SyllabusTeachingMethodsRow {
  code: string;
  description: string;
  methods: string[];
}

export interface SyllabusTeachingMethodsContent {
  rows: SyllabusTeachingMethodsRow[];
  definitions: SyllabusMethodDefinition[];
}

export interface SyllabusToolItem {
  name: string;
  category: string;
  description: string;
}

export interface SyllabusTeachingToolsContent {
  items: SyllabusToolItem[];
}

export interface SyllabusOutcomeAssessment {
  code: string;
  description: string;
  methods: string[];
}

export interface SyllabusPointRow {
  classesType: string;
  technique: string;
  description: string;
  points: number;
}

export interface SyllabusAssessmentContent {
  creditForm: string;
  outcomeAssessments: SyllabusOutcomeAssessment[];
  pointRows: SyllabusPointRow[];
  rules: string[];
}

export type SyllabusSectionContent =
  | SyllabusEctsContent
  | SyllabusRichTextContent
  | SyllabusLiteratureContent
  | SyllabusOutcomesContent
  | SyllabusProgramContent
  | SyllabusTeachingMethodsContent
  | SyllabusTeachingToolsContent
  | SyllabusAssessmentContent
  | null;

export interface CourseSyllabusSection {
  definitionId: number;
  key: string;
  title: string;
  kind: SyllabusSectionKind;
  isSystem: boolean;
  sortOrder: number;
  content: SyllabusSectionContent;
}

export interface CourseSyllabus {
  courseId: number;
  code: string;
  title: string;
  ects: number | null;
  durationHours: number;
  creditForm: string;
  canEdit: boolean;
  hasContent: boolean;
  updatedAt: string | null;
  gradingScale: GradingScaleBand[];
  defaultRules: string[];
  sections: CourseSyllabusSection[];
}

export interface SaveCourseSyllabusRequest {
  creditForm: string;
  sections: Array<{
    definitionId: number;
    content: unknown;
  }>;
}

export function emptyContentForKind(kind: SyllabusSectionKind): SyllabusSectionContent {
  switch (kind) {
    case SyllabusSectionKind.EctsBreakdown:
      return { moduleLabel: "", rows: [], notes: "" };
    case SyllabusSectionKind.LiteratureList:
      return { items: [""] };
    case SyllabusSectionKind.LearningOutcomes:
      return { items: [{ code: "", description: "" }] };
    case SyllabusSectionKind.ProgramContent:
      return { rows: [{ code: "", description: "", contents: [""] }], topics: [""] };
    case SyllabusSectionKind.TeachingMethods:
      return { rows: [{ code: "", description: "", methods: [""] }], definitions: [] };
    case SyllabusSectionKind.TeachingTools:
      return { items: [{ name: "", category: "", description: "" }] };
    case SyllabusSectionKind.Assessment:
      return { creditForm: "", outcomeAssessments: [], pointRows: [], rules: [""] };
    default:
      return { html: "" };
  }
}

export function formatGradeValue(value: number): string {
  return value.toLocaleString("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function sumPointRows(rows: SyllabusPointRow[]): number {
  return rows.reduce((sum, row) => sum + (Number(row.points) || 0), 0);
}
