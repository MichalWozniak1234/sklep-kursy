import type { ReactNode, SelectHTMLAttributes } from "react";

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
  children: ReactNode;
  label?: string;
  containerClassName?: string;
  onValueChange?: (value: string) => void;
}

export default function Select({
  children,
  label,
  id,
  containerClassName,
  onValueChange,
  className,
  ...props
}: SelectProps) {
  const select = (
    <select
      id={id}
      className={className}
      onChange={(event) => onValueChange?.(event.target.value)}
      {...props}
    >
      {children}
    </select>
  );

  if (!label) {
    return select;
  }

  const classes = ["field", containerClassName].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      <label htmlFor={id}>{label}</label>
      {select}
    </div>
  );
}
