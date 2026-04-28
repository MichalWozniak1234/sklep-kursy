export type ValidationErrors<TField extends string = string> = Partial<
  Record<TField, string>
>;

export interface ValidationResult<TField extends string = string> {
  fieldErrors: ValidationErrors<TField>;
  message: string;
}

export function createValidationResult<TField extends string>(
  fieldEntries: Array<[TField, string | null | undefined]>,
  _summaryLabels?: string[]
): ValidationResult<TField> {
  void _summaryLabels;

  const fieldErrors = fieldEntries.reduce<ValidationErrors<TField>>((acc, [field, error]) => {
    if (error) {
      acc[field] = error;
    }

    return acc;
  }, {});

  return {
    fieldErrors,
    message: buildValidationMessage(Object.values(fieldErrors)),
  };
}

export function hasValidationErrors<TField extends string>(
  result: ValidationResult<TField>
) {
  return Object.keys(result.fieldErrors).length > 0;
}

export function buildValidationMessage(labels: string[]) {
  return labels
    .map((label) => label.trim())
    .filter(Boolean)
    .join(" ");
}
