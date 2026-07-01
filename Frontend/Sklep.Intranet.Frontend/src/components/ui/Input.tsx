import type { InputHTMLAttributes } from "react";
import InfoTooltip from "@/components/common/InfoTooltip";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label?: string;
  containerClassName?: string;
  error?: string;
  hideErrorMessage?: boolean;
  info?: string;
  numeric?: boolean;
  suffix?: string;
  onValueChange?: (value: string) => void;
}

export default function Input({
  label,
  id,
  containerClassName,
  error,
  hideErrorMessage = false,
  info,
  numeric = false,
  suffix,
  onValueChange,
  className,
  type,
  ...props
}: InputProps) {
  const isNumericInput = numeric || type === "number" || Boolean(suffix);
  const inputClasses = [
    className,
    error ? "field-control-error" : "",
    isNumericInput ? "input-numeric" : "",
    suffix ? "input-with-suffix" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const baseInput = (
    <input
      id={id}
      aria-invalid={Boolean(error)}
      className={inputClasses}
      onChange={(event) => onValueChange?.(event.target.value)}
      type={type}
      {...props}
    />
  );

  const input = suffix ? (
    <span
      className={[
        "input-suffix-wrapper",
        error ? "input-suffix-wrapper-error" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {baseInput}
      <span className="input-suffix" aria-hidden="true">
        {suffix}
      </span>
    </span>
  ) : (
    baseInput
  );

  if (!label) {
    return input;
  }

  const classes = [
    "field",
    error ? "field-has-error" : "",
    info ? "field-with-info" : "",
    containerClassName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      {info ? (
        <span className="field-label-row">
          <label htmlFor={id}>{label}</label>
          <InfoTooltip text={info} />
        </span>
      ) : (
        <label htmlFor={id}>{label}</label>
      )}
      {input}
      {error && !hideErrorMessage ? <span className="field-error">{error}</span> : null}
    </div>
  );
}
