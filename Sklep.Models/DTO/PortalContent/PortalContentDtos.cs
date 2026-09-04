namespace Sklep.Models.DTO.PortalContent;

public class PortalAnnouncementListItemDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsPublished { get; set; }
    public DateTime? PublishedAtUtc { get; set; }
    public int TargetAudience { get; set; }
    public string TargetAudienceLabel { get; set; } = string.Empty;
    public string AuthorName { get; set; } = string.Empty;
}

public class PortalAnnouncementFormDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsPublished { get; set; }
    public DateTime? PublishedAtUtc { get; set; }
    public int TargetAudience { get; set; }
    public string AuthorName { get; set; } = string.Empty;
}

public class PortalUserAnnouncementDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public DateTime? PublishedAtUtc { get; set; }
    public int TargetAudience { get; set; }
    public string TargetAudienceLabel { get; set; } = string.Empty;
    public string AuthorName { get; set; } = string.Empty;
    public DateTime? ReadAtUtc { get; set; }
    public bool IsRead => ReadAtUtc.HasValue;
}

/// <summary>
/// Strona listy komunikatów użytkownika + liczba nieodczytanych (do badge/summary).
/// </summary>
public sealed class PortalUserAnnouncementPagedResultDto
{
    public IReadOnlyList<PortalUserAnnouncementDto> Items { get; init; } = [];
    public int Page { get; init; }
    public int PageSize { get; init; }
    public int TotalCount { get; init; }
    public int TotalPages { get; init; }
    public int UnreadCount { get; init; }
}

public class PortalNewsArticleListItemDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public bool IsFeatured { get; set; }
    public bool IsPublished { get; set; }
    public DateTime? PublishedAtUtc { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string ImageOrientation { get; set; } = "horizontal";
    public string LinkUrl { get; set; } = string.Empty;
    public string AuthorName { get; set; } = string.Empty;
}

public class PortalNewsArticleFormDto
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
    public string AuthorName { get; set; } = string.Empty;
}

public class PortalPublishedNewsArticleDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public string ImageOrientation { get; set; } = "horizontal";
    public string LinkUrl { get; set; } = string.Empty;
    public bool IsFeatured { get; set; }
    public DateTime? PublishedAtUtc { get; set; }
    public string AuthorName { get; set; } = string.Empty;
}

public class PortalDashboardAnnouncementDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
}

public class PortalDashboardNewsDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public string ImageOrientation { get; set; } = "horizontal";
    public string LinkUrl { get; set; } = string.Empty;
    public bool IsFeatured { get; set; }
}

public class PortalDashboardContentDto
{
    public int AnnouncementCount { get; set; }
    public IList<PortalDashboardAnnouncementDto> Announcements { get; set; } = new List<PortalDashboardAnnouncementDto>();
    public IList<PortalDashboardNewsDto> News { get; set; } = new List<PortalDashboardNewsDto>();
}
