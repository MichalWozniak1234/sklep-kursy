using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseTaskSubmission : Rekord
{
    public int Id { get; set; }
    public int CourseTaskId { get; set; }
    public CourseTask? CourseTask { get; set; }
    public int CourseGroupMemberId { get; set; }
    public CourseGroupMember? CourseGroupMember { get; set; }
    public string TextContent { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
    public bool IsLate { get; set; }
    public decimal? EarnedPoints { get; set; }
    public string Feedback { get; set; } = string.Empty;
    public bool? IsPassed { get; set; }
    public DateTime? GradedAt { get; set; }
    public int? GradedByLecturerId { get; set; }
    public Lecturer? GradedByLecturer { get; set; }
    public ICollection<CourseTaskSubmissionAttachment> Attachments { get; set; } =
        new List<CourseTaskSubmissionAttachment>();
}
