namespace Sklep.Models.Requests.Schedule;

public class ScheduleExportRequest
{
    public int SemesterId { get; set; }
    public string SemesterName { get; set; } = string.Empty;
    public DateTime DateFromUtc { get; set; }
    public DateTime DateToUtc { get; set; }
    public string GridRangeMode { get; set; } = "Week";
    public string ViewMode { get; set; } = "grid";
    public IList<int> CourseIds { get; set; } = [];
    public IList<int> CourseGroupIds { get; set; } = [];
    public IList<int> StudentGroupIds { get; set; } = [];
    public IList<int> StudentProfileIds { get; set; } = [];
    public IList<int> LecturerIds { get; set; } = [];
    public IList<int> RoomIds { get; set; } = [];
    public IList<int> Statuses { get; set; } = [];
    public IList<int> TimeGridIds { get; set; } = [];
    public int? DeliveryModeId { get; set; }
    public IList<string> FilterSummary { get; set; } = [];
}
