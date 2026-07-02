export const weekdayOptions = [
  { value: "1", short: "Pn", label: "Poniedzialek", dayOfWeek: 1 },
  { value: "2", short: "Wt", label: "Wtorek", dayOfWeek: 2 },
  { value: "3", short: "Sr", label: "Sroda", dayOfWeek: 3 },
  { value: "4", short: "Cz", label: "Czwartek", dayOfWeek: 4 },
  { value: "5", short: "Pt", label: "Piatek", dayOfWeek: 5 },
  { value: "6", short: "So", label: "Sobota", dayOfWeek: 6 },
  { value: "7", short: "Nd", label: "Niedziela", dayOfWeek: 7 },
] as const;

export const allWeekdayValues = weekdayOptions.map((day) => day.value);
