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

export type GradingScaleBand = {
  id?: number;
  pointsFrom: number;
  pointsTo: number;
  gradeValue: number;
  shortLabel: string;
  ectsEquivalent: string;
  nluEquivalent: string;
  sortOrder?: number;
};

export type SyllabusEctsContent = {
  moduleLabel: string;
  rows: { activity: string; hours: number }[];
  notes: string;
};

export type SyllabusLiteratureContent = {
  items: string[];
};

export type SyllabusOutcomesContent = {
  items: { code: string; description: string }[];
};

export type SyllabusProgramContent = {
  rows: { code: string; description: string; contents: string[] }[];
  topics: string[];
};

export type SyllabusTeachingMethodsContent = {
  rows: { code: string; description: string; methods: string[] }[];
  definitions: { name: string; html: string }[];
};

export type SyllabusTeachingToolsContent = {
  items: { name: string; category: string; description: string }[];
};

export type SyllabusAssessmentContent = {
  creditForm: string;
  outcomeAssessments: { code: string; description: string; methods: string[] }[];
  pointRows: { classesType: string; technique: string; description: string; points: number }[];
  rules: string[];
};

export type CourseSyllabusSection = {
  definitionId: number;
  key: string;
  title: string;
  kind: number;
  isSystem: boolean;
  sortOrder: number;
  content: Record<string, unknown> | null;
};

export type CourseSyllabus = {
  courseId: number;
  code: string;
  title: string;
  ects: number | null;
  durationHours: number;
  creditForm: string;
  canEdit: boolean;
  hasContent: boolean;
  updatedAt?: string | null;
  gradingScale: GradingScaleBand[];
  defaultRules?: string[];
  sections: CourseSyllabusSection[];
};

export function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

export function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

export function asNumber(value: unknown): number {
  return typeof value === 'number' ? value : Number(value) || 0;
}

export function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => asString(item)).filter(Boolean) : [];
}

export function formatGradeValue(value: number): string {
  return value.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function formatPoints(value: number): string {
  return value.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function sumPointRows(rows: SyllabusAssessmentContent['pointRows']): number {
  return rows.reduce((sum, row) => sum + (Number(row.points) || 0), 0);
}

export function parseEctsContent(content: unknown): SyllabusEctsContent {
  const raw = asRecord(content);
  return {
    moduleLabel: asString(raw.moduleLabel),
    notes: asString(raw.notes),
    rows: Array.isArray(raw.rows)
      ? raw.rows.map((row) => {
          const item = asRecord(row);
          return { activity: asString(item.activity), hours: asNumber(item.hours) };
        })
      : [],
  };
}

export function parseLiteratureContent(content: unknown): SyllabusLiteratureContent {
  return { items: asStringList(asRecord(content).items) };
}

export function parseOutcomesContent(content: unknown): SyllabusOutcomesContent {
  const raw = asRecord(content);
  return {
    items: Array.isArray(raw.items)
      ? raw.items.map((row) => {
          const item = asRecord(row);
          return { code: asString(item.code), description: asString(item.description) };
        })
      : [],
  };
}

export function parseProgramContent(content: unknown): SyllabusProgramContent {
  const raw = asRecord(content);
  return {
    topics: asStringList(raw.topics),
    rows: Array.isArray(raw.rows)
      ? raw.rows.map((row) => {
          const item = asRecord(row);
          return {
            code: asString(item.code),
            description: asString(item.description),
            contents: asStringList(item.contents),
          };
        })
      : [],
  };
}

export function parseTeachingMethodsContent(content: unknown): SyllabusTeachingMethodsContent {
  const raw = asRecord(content);
  return {
    rows: Array.isArray(raw.rows)
      ? raw.rows.map((row) => {
          const item = asRecord(row);
          return {
            code: asString(item.code),
            description: asString(item.description),
            methods: asStringList(item.methods),
          };
        })
      : [],
    definitions: Array.isArray(raw.definitions)
      ? raw.definitions.map((row) => {
          const item = asRecord(row);
          return { name: asString(item.name), html: asString(item.html) };
        })
      : [],
  };
}

export function parseTeachingToolsContent(content: unknown): SyllabusTeachingToolsContent {
  const raw = asRecord(content);
  return {
    items: Array.isArray(raw.items)
      ? raw.items.map((row) => {
          const item = asRecord(row);
          return {
            name: asString(item.name),
            category: asString(item.category),
            description: asString(item.description),
          };
        })
      : [],
  };
}

export function parseAssessmentContent(content: unknown): SyllabusAssessmentContent {
  const raw = asRecord(content);
  return {
    creditForm: asString(raw.creditForm),
    outcomeAssessments: Array.isArray(raw.outcomeAssessments)
      ? raw.outcomeAssessments.map((row) => {
          const item = asRecord(row);
          return {
            code: asString(item.code),
            description: asString(item.description),
            methods: asStringList(item.methods),
          };
        })
      : [],
    pointRows: Array.isArray(raw.pointRows)
      ? raw.pointRows.map((row) => {
          const item = asRecord(row);
          return {
            classesType: asString(item.classesType),
            technique: asString(item.technique),
            description: asString(item.description),
            points: asNumber(item.points),
          };
        })
      : [],
    rules: asStringList(raw.rules),
  };
}

export function parseRichHtml(content: unknown): string {
  return asString(asRecord(content).html);
}
