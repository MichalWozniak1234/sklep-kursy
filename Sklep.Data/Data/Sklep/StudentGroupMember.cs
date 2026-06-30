using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class StudentGroupMember : Rekord
{
    public int Id { get; set; }
    public int StudentGroupId { get; set; }
    public StudentGroup? StudentGroup { get; set; }
    public int? StudentProfileId { get; set; }
    public StudentProfile? StudentProfile { get; set; }
    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LeftAt { get; set; }
    public string Notes { get; set; } = string.Empty;
}
