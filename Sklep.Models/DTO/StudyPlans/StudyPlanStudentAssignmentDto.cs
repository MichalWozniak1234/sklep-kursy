namespace Sklep.Models.DTO.StudyPlans;

public class StudyPlanStudentAssignmentDto
{
    public int StudentProfileId { get; set; }
    public string StudentFullName { get; set; } = string.Empty;
    public string StudentNumber { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
    public int Source { get; set; }
    public string SourceLabel { get; set; } = string.Empty;
    public int? SourceGroupId { get; set; }
    public string SourceGroupCode { get; set; } = string.Empty;
    public DateTime AssignedAt { get; set; }
}
