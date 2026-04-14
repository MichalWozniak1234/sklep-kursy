import type { InputHTMLAttributes } from "react";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label?: string;
  containerClassName?: string;
  onValueChange?: (value: string) => void;
}

export default function Input({
  label,
  id,
  containerClassName,
  onValueChange,
  className,
  ...props
}: InputProps) {
  const input = (
    <input
      id={id}
      className={className}
      onChange={(event) => onValueChange?.(event.target.value)}
      {...props}
    />
  );

  if (!label) {
    return input;
  }

  const classes = ["field", containerClassName].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      <label htmlFor={id}>{label}</label>
      {input}
    </div>
  );
}
