import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectProps {
  id?: string;
  label?: string;
  placeholder?: string;
  options: MultiSelectOption[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  containerClassName?: string;
  emptyMessage?: string;
  disabled?: boolean;
}

interface PopoverPosition {
  top: number;
  left: number;
  width: number;
}

export default function MultiSelect({
  id,
  label,
  placeholder = "Wszystkie",
  options,
  selectedValues,
  onChange,
  containerClassName,
  emptyMessage = "Brak opcji",
  disabled = false,
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState<PopoverPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!isOpen) {
      setPopoverPosition(null);
      return;
    }

    const updatePosition = () => {
      if (!triggerRef.current) {
        return;
      }

      const rect = triggerRef.current.getBoundingClientRect();
      setPopoverPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
      });
    };

    updatePosition();

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      const insideTrigger = triggerRef.current?.contains(target) ?? false;
      const insidePopover = popoverRef.current?.contains(target) ?? false;
      if (!insideTrigger && !insidePopover) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues]);

  const triggerLabel = useMemo(() => {
    if (selectedValues.length === 0) {
      return placeholder;
    }

    if (selectedValues.length === 1) {
      const single = options.find((option) => option.value === selectedValues[0]);
      return single ? single.label : placeholder;
    }

    return `Wybrano: ${selectedValues.length}`;
  }, [options, placeholder, selectedValues]);

  const toggleValue = (value: string) => {
    if (selectedSet.has(value)) {
      onChange(selectedValues.filter((current) => current !== value));
    } else {
      onChange([...selectedValues, value]);
    }
  };

  const selectAll = () => {
    onChange(options.map((option) => option.value));
  };

  const clearAll = () => {
    onChange([]);
  };

  const containerClasses = ["field", "multi-select", containerClassName]
    .filter(Boolean)
    .join(" ");

  const triggerId = id ? `${id}Trigger` : undefined;

  return (
    <div className={containerClasses}>
      {label ? <label htmlFor={triggerId}>{label}</label> : null}
      <button
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="field-trigger-button multi-select-trigger"
        disabled={disabled}
        id={triggerId}
        onClick={() => setIsOpen((prev) => !prev)}
        ref={triggerRef}
        type="button"
      >
        <span className="multi-select-trigger-label">{triggerLabel}</span>
        <span aria-hidden="true" className="multi-select-trigger-caret">
          ▾
        </span>
      </button>

      {isOpen && popoverPosition && typeof document !== "undefined"
        ? createPortal(
            <div
              aria-multiselectable="true"
              className="multi-select-popover"
              ref={popoverRef}
              role="listbox"
              style={{
                top: popoverPosition.top,
                left: popoverPosition.left,
                width: popoverPosition.width,
              }}
            >
              <div className="multi-select-popover-actions">
                <button
                  className="multi-select-popover-action"
                  disabled={options.length === 0 || selectedValues.length === options.length}
                  onClick={selectAll}
                  type="button"
                >
                  Zaznacz wszystkie
                </button>
                <button
                  className="multi-select-popover-action"
                  disabled={selectedValues.length === 0}
                  onClick={clearAll}
                  type="button"
                >
                  Wyczyść
                </button>
              </div>

              <div className="multi-select-popover-list">
                {options.length === 0 ? (
                  <div className="multi-select-popover-empty">{emptyMessage}</div>
                ) : (
                  options.map((option) => {
                    const isChecked = selectedSet.has(option.value);
                    return (
                      <label
                        className={`multi-select-option${isChecked ? " is-checked" : ""}`}
                        key={option.value}
                      >
                        <input
                          checked={isChecked}
                          onChange={() => toggleValue(option.value)}
                          type="checkbox"
                        />
                        <span>{option.label}</span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
