import type { TextareaHTMLAttributes } from "react";

interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  label?: string;
  containerClassName?: string;
  error?: string;
  onValueChange?: (value: string) => void;
}

export default function TextArea({
  label,
  id,
  containerClassName,
  error,
  onValueChange,
  className,
  ...props
}: TextAreaProps) {
  const textAreaClasses = [className, error ? "field-control-error" : ""]
    .filter(Boolean)
    .join(" ");

  const textArea = (
    <textarea
      id={id}
      aria-invalid={Boolean(error)}
      className={textAreaClasses}
      onChange={(event) => onValueChange?.(event.target.value)}
      {...props}
    />
  );

  if (!label) {
    return textArea;
  }

  const classes = ["field", error ? "field-has-error" : "", containerClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <label htmlFor={id}>{label}</label>
      {textArea}
      {error ? <span className="field-error">{error}</span> : null}
    </div>
  );
}
