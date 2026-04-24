import type { ReactNode, SelectHTMLAttributes } from "react";

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
  children: ReactNode;
  label?: string;
  containerClassName?: string;
  error?: string;
  hideErrorMessage?: boolean;
  onValueChange?: (value: string) => void;
}

export default function Select({
  children,
  label,
  id,
  containerClassName,
  error,
  hideErrorMessage = false,
  onValueChange,
  className,
  ...props
}: SelectProps) {
  const selectClasses = [className, error ? "field-control-error" : ""]
    .filter(Boolean)
    .join(" ");

  const select = (
    <select
      id={id}
      aria-invalid={Boolean(error)}
      className={selectClasses}
      onChange={(event) => onValueChange?.(event.target.value)}
      {...props}
    >
      {children}
    </select>
  );

  if (!label) {
    return select;
  }

  const classes = ["field", error ? "field-has-error" : "", containerClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <label htmlFor={id}>{label}</label>
      {select}
      {error && !hideErrorMessage ? <span className="field-error">{error}</span> : null}
    </div>
  );
}
