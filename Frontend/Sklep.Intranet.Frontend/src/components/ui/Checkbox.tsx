import type { InputHTMLAttributes } from "react";

interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label: string;
  containerClassName?: string;
  onCheckedChange?: (checked: boolean) => void;
}

export default function Checkbox({
  label,
  id,
  containerClassName,
  className,
  onCheckedChange,
  ...props
}: CheckboxProps) {
  const classes = ["checkbox-field", containerClassName].filter(Boolean).join(" ");

  return (
    <label className={classes} htmlFor={id}>
      <input
        id={id}
        className={className}
        type="checkbox"
        onChange={(event) => onCheckedChange?.(event.target.checked)}
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
