using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class Enrollment : Rekord
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public int? OrderItemId { get; set; }
    public OrderItem? OrderItem { get; set; }
    public EnrollmentSource Source { get; set; } = EnrollmentSource.Purchased;
    public int? StudentStudyPlanId { get; set; }
    public StudentStudyPlan? StudentStudyPlan { get; set; }
    public CourseGroupMember? CourseGroupMember { get; set; }
    public EnrollmentStatus Status { get; set; } = EnrollmentStatus.Active;
    public decimal ProgressPercentage { get; set; }
    public DateTime ActivatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    public DateTime? ExpiresAt { get; set; }
}
