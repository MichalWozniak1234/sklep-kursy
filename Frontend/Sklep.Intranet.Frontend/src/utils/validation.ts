export type ValidationErrors<TField extends string = string> = Partial<
  Record<TField, string>
>;

export interface ValidationResult<TField extends string = string> {
  fieldErrors: ValidationErrors<TField>;
  message: string;
}

export function createValidationResult<TField extends string>(
  fieldEntries: Array<[TField, string | null | undefined]>,
  summaryLabels?: string[]
): ValidationResult<TField> {
  const fieldErrors = fieldEntries.reduce<ValidationErrors<TField>>((acc, [field, error]) => {
    if (error) {
      acc[field] = error;
    }

    return acc;
  }, {});

  return {
    fieldErrors,
    message: buildValidationMessage(summaryLabels ?? Object.values(fieldErrors)),
  };
}

export function hasValidationErrors<TField extends string>(
  result: ValidationResult<TField>
) {
  return Object.keys(result.fieldErrors).length > 0;
}

export function buildValidationMessage(labels: string[]) {
  const normalizedLabels = labels
    .map((label) => label.trim())
    .filter(Boolean);

  if (normalizedLabels.length === 0) {
    return "";
  }

  if (normalizedLabels.length === 1) {
    return `Uzupełnij lub popraw pole: ${normalizedLabels[0]}.`;
  }

  return `Uzupełnij lub popraw pola: ${normalizedLabels.join(", ")}.`;
}
