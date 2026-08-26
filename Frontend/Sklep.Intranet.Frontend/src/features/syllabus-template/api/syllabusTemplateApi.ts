import { apiClient } from "@/api/axios";
import type {
  CreateGradingScaleBandRequest,
  CreateSyllabusDefaultRuleRequest,
  CreateSyllabusSectionDefinitionRequest,
  GradingScaleBand,
  SyllabusDefaultRule,
  SyllabusSectionDefinition,
  UpdateGradingScaleBandRequest,
  UpdateSyllabusDefaultRuleRequest,
  UpdateSyllabusSectionDefinitionRequest,
} from "@/features/syllabus-template/types/syllabusTemplate";

const base = "/syllabustemplate";

export const syllabusTemplateApi = {
  getSections: () =>
    apiClient.get<SyllabusSectionDefinition[]>(`${base}/sections`).then((response) => response.data),
  createSection: (request: CreateSyllabusSectionDefinitionRequest) =>
    apiClient.post<SyllabusSectionDefinition>(`${base}/sections`, request).then((response) => response.data),
  updateSection: (request: UpdateSyllabusSectionDefinitionRequest) =>
    apiClient
      .put<SyllabusSectionDefinition>(`${base}/sections/${request.id}`, request)
      .then((response) => response.data),
  deleteSection: (id: number) => apiClient.delete(`${base}/sections/${id}`),

  getGradingScale: () =>
    apiClient.get<GradingScaleBand[]>(`${base}/grading-scale`).then((response) => response.data),
  createGradingScaleBand: (request: CreateGradingScaleBandRequest) =>
    apiClient.post<GradingScaleBand>(`${base}/grading-scale`, request).then((response) => response.data),
  updateGradingScaleBand: (request: UpdateGradingScaleBandRequest) =>
    apiClient
      .put<GradingScaleBand>(`${base}/grading-scale/${request.id}`, request)
      .then((response) => response.data),
  deleteGradingScaleBand: (id: number) => apiClient.delete(`${base}/grading-scale/${id}`),

  getRules: () =>
    apiClient.get<SyllabusDefaultRule[]>(`${base}/rules`).then((response) => response.data),
  createRule: (request: CreateSyllabusDefaultRuleRequest) =>
    apiClient.post<SyllabusDefaultRule>(`${base}/rules`, request).then((response) => response.data),
  updateRule: (request: UpdateSyllabusDefaultRuleRequest) =>
    apiClient.put<SyllabusDefaultRule>(`${base}/rules/${request.id}`, request).then((response) => response.data),
  deleteRule: (id: number) => apiClient.delete(`${base}/rules/${id}`),
};
