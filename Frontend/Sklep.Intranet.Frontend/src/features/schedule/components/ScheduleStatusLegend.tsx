import { scheduleStatusLegendItems } from "@/features/schedule/utils/scheduleStatusPresentation";

export default function ScheduleStatusLegend() {
  return (
    <div className="schedule-status-legend" aria-label="Legenda statusow spotkan">
      {scheduleStatusLegendItems.map((item) => (
        <span className={`schedule-status-legend-item ${item.className}`} key={item.className}>
          <span aria-hidden="true" className="schedule-status-legend-dot" />
          {item.label}
        </span>
      ))}
    </div>
  );
}
