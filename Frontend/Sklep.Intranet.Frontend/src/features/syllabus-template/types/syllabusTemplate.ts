export type SyllabusSectionKind =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8;

export const SYLLABUS_SECTION_KIND_LABELS: Record<SyllabusSectionKind, string> = {
  0: "Podział ECTS",
  1: "Tekst",
  2: "Lista literatury",
  3: "Efekty uczenia",
  4: "Treści programowe",
  5: "Metody dydaktyczne",
  6: "Narzędzia dydaktyczne",
  7: "Warunki zaliczenia",
  8: "Tekst własny",
};

export interface SyllabusSectionDefinition {
  id: number;
  key: string;
  title: string;
  kind: SyllabusSectionKind;
  sortOrder: number;
  isSystem: boolean;
  isEnabled: boolean;
}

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

export interface SyllabusDefaultRule {
  id: number;
  text: string;
  sortOrder: number;
}

export interface CreateSyllabusSectionDefinitionRequest {
  title: string;
  sortOrder: number;
  isEnabled: boolean;
}

export interface UpdateSyllabusSectionDefinitionRequest extends CreateSyllabusSectionDefinitionRequest {
  id: number;
}

export interface CreateGradingScaleBandRequest {
  pointsFrom: number;
  pointsTo: number;
  gradeValue: number;
  shortLabel: string;
  ectsEquivalent: string;
  nluEquivalent: string;
  sortOrder: number;
}

export interface UpdateGradingScaleBandRequest extends CreateGradingScaleBandRequest {
  id: number;
}

export interface CreateSyllabusDefaultRuleRequest {
  text: string;
  sortOrder: number;
}

export interface UpdateSyllabusDefaultRuleRequest extends CreateSyllabusDefaultRuleRequest {
  id: number;
}
