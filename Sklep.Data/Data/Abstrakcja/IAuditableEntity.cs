namespace Sklep.Data.Data.Abstrakcja;

public interface IAuditableEntity
{
    DateTime CreateDatetimeAt { get; set; }
    string? CreatedByUserId { get; set; }
    DateTime? EditDatetimeAt { get; set; }
    string? EditedByUserId { get; set; }
    DateTime? DeleteDatetimeAt { get; set; }
    string? DeletedByUserId { get; set; }
    bool IsDeleted { get; set; }
}
