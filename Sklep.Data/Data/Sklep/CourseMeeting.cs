using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class CourseMeeting : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public int? CourseDeliveryId { get; set; }
    public CourseDelivery? CourseDelivery { get; set; }
    public int LecturerId { get; set; }
    public Lecturer? Lecturer { get; set; }
    public CourseMeetingType MeetingType { get; set; } = CourseMeetingType.Lecture;
    public DateTime StartAt { get; set; } = DateTime.UtcNow;
    public DateTime EndAt { get; set; } = DateTime.UtcNow;
    public string Location { get; set; } = string.Empty;
    public int? DeliveryModeId { get; set; }
    public DeliveryMode? DeliveryMode { get; set; }
    public CourseMeetingStatus Status { get; set; } = CourseMeetingStatus.Scheduled;
    public string CancellationReason { get; set; } = string.Empty;
    public int? RescheduledFromMeetingId { get; set; }
    public CourseMeeting? RescheduledFromMeeting { get; set; }
    public ICollection<CourseMeeting> RescheduledMeetings { get; set; } = new List<CourseMeeting>();
    public string Topic { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
}
