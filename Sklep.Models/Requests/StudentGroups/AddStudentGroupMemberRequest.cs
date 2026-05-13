namespace Sklep.Models.Requests.StudentGroups;

public class AddStudentGroupMemberRequest
{
    public int? StudentProfileId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public DateTime? JoinedAt { get; set; }
    public string Notes { get; set; } = string.Empty;
}
