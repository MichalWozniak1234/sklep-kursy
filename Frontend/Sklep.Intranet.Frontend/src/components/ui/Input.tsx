import type { InputHTMLAttributes } from "react";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label?: string;
  containerClassName?: string;
  error?: string;
  hideErrorMessage?: boolean;
  onValueChange?: (value: string) => void;
}

export default function Input({
  label,
  id,
  containerClassName,
  error,
  hideErrorMessage = false,
  onValueChange,
  className,
  ...props
}: InputProps) {
  const inputClasses = [className, error ? "field-control-error" : ""].filter(Boolean).join(" ");

  const input = (
    <input
      id={id}
      aria-invalid={Boolean(error)}
      className={inputClasses}
      onChange={(event) => onValueChange?.(event.target.value)}
      {...props}
    />
  );

  if (!label) {
    return input;
  }

  const classes = ["field", error ? "field-has-error" : "", containerClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <label htmlFor={id}>{label}</label>
      {input}
      {error && !hideErrorMessage ? <span className="field-error">{error}</span> : null}
    </div>
  );
}
