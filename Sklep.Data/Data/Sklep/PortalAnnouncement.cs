using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class PortalAnnouncement : Rekord
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsPublished { get; set; }
    public DateTime? PublishedAtUtc { get; set; }
    public PortalContentTargetAudience TargetAudience { get; set; } = PortalContentTargetAudience.All;
    public int? AuthorWorkerId { get; set; }
    public Worker? AuthorWorker { get; set; }
}
