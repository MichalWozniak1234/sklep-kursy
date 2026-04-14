import type { TextareaHTMLAttributes } from "react";

interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  label?: string;
  containerClassName?: string;
  onValueChange?: (value: string) => void;
}

export default function TextArea({
  label,
  id,
  containerClassName,
  onValueChange,
  className,
  ...props
}: TextAreaProps) {
  const textArea = (
    <textarea
      id={id}
      className={className}
      onChange={(event) => onValueChange?.(event.target.value)}
      {...props}
    />
  );

  if (!label) {
    return textArea;
  }

  const classes = ["field", containerClassName].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      <label htmlFor={id}>{label}</label>
      {textArea}
    </div>
  );
}
