using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class PortalNewsArticle : Rekord
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public string ImageOrientation { get; set; } = "horizontal";
    public string LinkUrl { get; set; } = string.Empty;
    public bool IsFeatured { get; set; }
    public bool IsPublished { get; set; }
    public DateTime? PublishedAtUtc { get; set; }
    public int? AuthorWorkerId { get; set; }
    public Worker? AuthorWorker { get; set; }
}
