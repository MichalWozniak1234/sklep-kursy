import { formatPointValue } from "@/features/lecturer-courses/types/lecturerGrade";

interface GradeEarnedInputProps {
  disabled?: boolean;
  earnedPoints: number | null;
  maxPoints: number;
  onChange: (value: number | null) => void;
}

function parseEarnedValue(rawValue: string): number | null {
  const normalized = rawValue.replace(",", ".").trim();
  if (!normalized) {
    return null;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export default function GradeEarnedInput({
  disabled = false,
  earnedPoints,
  maxPoints,
  onChange,
}: GradeEarnedInputProps) {
  const displayValue =
    earnedPoints === null || earnedPoints === undefined ? "" : formatPointValue(earnedPoints);
  const isOverMax = earnedPoints !== null && earnedPoints > maxPoints;
  const isNegative = earnedPoints !== null && earnedPoints < 0;

  return (
    <div className="grade-earned-input-wrap">
      <input
        aria-invalid={isOverMax || isNegative}
        className={`grade-earned-input attendance-field-input${
          isOverMax || isNegative ? " grade-earned-input-invalid" : ""
        }${earnedPoints === null ? " grade-earned-input-empty" : ""}`}
        disabled={disabled}
        inputMode="decimal"
        onChange={(event) => onChange(parseEarnedValue(event.target.value))}
        placeholder="—"
        title={`Maks. ${formatPointValue(maxPoints)} pkt`}
        type="text"
        value={displayValue}
      />
      <span className="grade-earned-max">/ {formatPointValue(maxPoints)}</span>
    </div>
  );
}
