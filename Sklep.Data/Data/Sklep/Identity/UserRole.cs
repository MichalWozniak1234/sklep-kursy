using Microsoft.AspNetCore.Identity;
using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep.Identity;

public class UserRole : IdentityUserRole<string>, IAuditableEntity
{
    public DateTime CreateDatetimeAt { get; set; } = DateTime.UtcNow;
    public string? CreatedByUserId { get; set; }
    public DateTime? EditDatetimeAt { get; set; }
    public string? EditedByUserId { get; set; }
    public DateTime? DeleteDatetimeAt { get; set; }
    public string? DeletedByUserId { get; set; }
    public bool IsDeleted { get; set; }
}
