import type {
  Subject,
  CreateSubjectRequest,
  UpdateSubjectRequest,
} from "@/features/subjects/types/subject";
import type { SubjectFormState } from "@/features/subjects/types/subjectForm";
import { createValidationResult } from "@/utils/validation";

interface ParsedSubjectFormState {
  categoryId: number;
  code: string;
  description: string;
  isPromoted: boolean;
  title: string;
}

export function toSubjectFormState(subject: Subject): SubjectFormState {
  return {
    id: subject.id,
    code: subject.code,
    title: subject.title,
    description: subject.description,
    isPromoted: subject.isPromoted ? "true" : "false",
    categoryId: subject.categoryId.toString(),
    categoryName: subject.categoryName,
    courseCount: subject.courseCount.toString(),
    activeCourseCount: subject.activeCourseCount.toString(),
  };
}

export function getSubjectValidationResult(formState: SubjectFormState) {
  const parsedCategoryId = Number(formState.categoryId);
  const codeMissing = !formState.code.trim();
  const titleMissing = !formState.title.trim();
  const categoryInvalid = Number.isNaN(parsedCategoryId) || parsedCategoryId <= 0;

  return createValidationResult(
    [
      ["code", codeMissing ? "Uzupelnij kod przedmiotu." : null],
      ["title", titleMissing ? "Uzupelnij nazwe przedmiotu." : null],
      ["categoryId", categoryInvalid ? "Wybierz kategorie przedmiotu." : null],
    ],
    [
      ...(codeMissing ? ["Kod"] : []),
      ...(titleMissing ? ["Nazwa"] : []),
      ...(categoryInvalid ? ["Kategoria"] : []),
    ]
  );
}

export function getSubjectValidationError(formState: SubjectFormState) {
  return getSubjectValidationResult(formState).message;
}

export function toCreateSubjectRequest(formState: SubjectFormState): CreateSubjectRequest {
  return parseSubjectFormState(formState);
}

export function toUpdateSubjectRequest(formState: SubjectFormState): UpdateSubjectRequest {
  if (formState.id === null) {
    throw new Error("Subject id is required for update.");
  }

  return {
    id: formState.id,
    ...parseSubjectFormState(formState),
  };
}

function parseSubjectFormState(formState: SubjectFormState): ParsedSubjectFormState {
  const parsedCategoryId = Number(formState.categoryId);

  if (
    !formState.code.trim() ||
    !formState.title.trim() ||
    Number.isNaN(parsedCategoryId) ||
    parsedCategoryId <= 0
  ) {
    throw new Error("Subject form state is invalid and cannot be converted into a request.");
  }

  return {
    code: formState.code.trim(),
    title: formState.title.trim(),
    description: formState.description.trim(),
    isPromoted: formState.isPromoted === "true",
    categoryId: parsedCategoryId,
  };
}
