import { categoryIconOptions } from "@/features/categories/types/categoryForm";

interface CategoryIconPickerProps {
  error?: string;
  id: string;
  label: string;
  onValueChange: (value: string) => void;
  value: string;
}

export default function CategoryIconPicker({
  error,
  id,
  label,
  onValueChange,
  value,
}: CategoryIconPickerProps) {
  return (
    <div className={`field ${error ? "field-has-error" : ""}`}>
      <label id={`${id}-label`}>{label}</label>
      <div
        aria-labelledby={`${id}-label`}
        className="category-icon-picker"
        id={id}
        role="listbox"
      >
        {categoryIconOptions.map((option) => {
          const isSelected = value === option.value;

          return (
            <button
              key={option.value}
              aria-label={option.label}
              aria-selected={isSelected}
              className={`category-icon-picker-option ${isSelected ? "is-selected" : ""}`}
              onClick={() => onValueChange(option.value)}
              role="option"
              title={option.label}
              type="button"
            >
              <i className={`bi ${option.value}`} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      {error ? <span className="field-error">{error}</span> : null}
    </div>
  );
}
