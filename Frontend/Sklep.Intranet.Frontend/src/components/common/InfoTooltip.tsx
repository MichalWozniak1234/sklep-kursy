import { useEffect, useRef, useState } from "react";

interface InfoTooltipProps {
  text: string;
  ariaLabel?: string;
}

export default function InfoTooltip({
  text,
  ariaLabel = "Wiecej informacji",
}: InfoTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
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

  return (
    <span ref={containerRef} className="info-tooltip">
      <button
        type="button"
        className="info-tooltip-trigger"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        onClick={(event) => {
          event.preventDefault();
          setIsOpen((prev) => !prev);
        }}
      >
        i
      </button>
      {isOpen ? (
        <span className="info-tooltip-bubble" role="tooltip">
          {text}
        </span>
      ) : null}
    </span>
  );
}
