using Microsoft.AspNetCore.Identity;
using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class User : IdentityUser<string>, IAuditableEntity
{
    public bool IsActive { get; set; } = true;
    public DateTime? LastLoginAt { get; set; }
    public BuyerProfile? BuyerProfile { get; set; }
    public StudentProfile? StudentProfile { get; set; }
    public Worker? WorkerProfile { get; set; }
    public ICollection<StudentProfile> PortalLinkedStudentProfiles { get; set; } = new List<StudentProfile>();
    public ICollection<Order> Orders { get; set; } = new List<Order>();
    public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
    public ICollection<Address> Addresses { get; set; } = new List<Address>();
    public ICollection<StudentGroupMember> StudentGroupMembers { get; set; } = new List<StudentGroupMember>();
    public ICollection<CourseGroupMember> CourseGroupMembers { get; set; } = new List<CourseGroupMember>();
    public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
    public string? CreatedByUserId { get; set; }
    public DateTime? EditDatetimeAt { get; set; }
    public string? EditedByUserId { get; set; }
    public DateTime? DeleteDatetimeAt { get; set; }
    public string? DeletedByUserId { get; set; }
    public bool IsDeleted { get; set; }
}
