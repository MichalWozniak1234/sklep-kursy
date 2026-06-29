namespace Sklep.Models.DTO.StudentGroups;

public class StudentGroupFormDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int? CurrentSemesterNumber { get; set; }
    public string Notes { get; set; } = string.Empty;
    public int? StudyPlanId { get; set; }
    public string StudyPlanName { get; set; } = string.Empty;
    public string StudyPlanCode { get; set; } = string.Empty;
    public int? FromSemesterNumber { get; set; }
    public int? SpecializationId { get; set; }
    public string Specialization { get; set; } = string.Empty;
    public IList<StudentGroupMemberListItemDto> Members { get; set; } = new List<StudentGroupMemberListItemDto>();
}
