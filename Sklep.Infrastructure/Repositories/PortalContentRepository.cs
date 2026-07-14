using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Auth;
using Sklep.Models.DTO.PortalContent;
using Sklep.Models.Requests.PortalContent;

namespace Sklep.Infrastructure.Repositories;

public class PortalContentRepository : BaseRepository, IPortalContentRepository
{
    public PortalContentRepository(SklepDbContext context) : base(context) { }

    public async Task<PortalDashboardContentDto> GetDashboardContentAsync(string portalZone)
    {
        var audiences = ResolveAudiences(portalZone);

        var announcements = await Context.PortalAnnouncements
            .AsNoTracking()
            .Where(item => item.IsPublished && audiences.Contains(item.TargetAudience))
            .OrderByDescending(item => item.PublishedAtUtc ?? item.CreateDatetimeAt)
            .Take(10)
            .Select(item => new PortalDashboardAnnouncementDto
            {
                Id = item.Id,
                Title = item.Title,
                Body = item.Body,
                ImageUrl = item.ImageUrl
            })
            .ToListAsync();

        var news = await Context.PortalNewsArticles
            .AsNoTracking()
            .Where(item => item.IsPublished)
            .OrderByDescending(item => item.IsFeatured)
            .ThenByDescending(item => item.PublishedAtUtc ?? item.CreateDatetimeAt)
            .Take(6)
            .Select(item => new PortalDashboardNewsDto
            {
                Id = item.Id,
                Title = item.Title,
                Summary = item.Summary,
                ImageUrl = item.ImageUrl,
                ImageOrientation = NormalizeNewsImageOrientation(item.ImageOrientation),
                LinkUrl = item.LinkUrl,
                IsFeatured = item.IsFeatured
            })
            .ToListAsync();

        return new PortalDashboardContentDto
        {
            AnnouncementCount = announcements.Count,
            Announcements = announcements,
            News = news
        };
    }

    public async Task<IList<PortalUserAnnouncementDto>> GetUserAnnouncementListAsync(
        string portalZone,
        string userId)
    {
        var audiences = ResolveAudiences(portalZone);

        return await Context.PortalAnnouncements
            .AsNoTracking()
            .Where(item => item.IsPublished && audiences.Contains(item.TargetAudience))
            .OrderByDescending(item => item.PublishedAtUtc ?? item.CreateDatetimeAt)
            .ThenByDescending(item => item.Id)
            .Select(item => new PortalUserAnnouncementDto
            {
                Id = item.Id,
                Title = item.Title,
                Body = item.Body,
                ImageUrl = item.ImageUrl,
                PublishedAtUtc = item.PublishedAtUtc,
                TargetAudience = (int)item.TargetAudience,
                TargetAudienceLabel = GetTargetAudienceLabel(item.TargetAudience),
                AuthorName = item.AuthorWorker == null
                    ? string.Empty
                    : item.AuthorWorker.FirstName + " " + item.AuthorWorker.LastName,
                ReadAtUtc = Context.PortalAnnouncementReads
                    .Where(read =>
                        read.PortalAnnouncementId == item.Id &&
                        read.UserId == userId)
                    .Select(read => (DateTime?)read.ReadAtUtc)
                    .FirstOrDefault()
            })
            .ToListAsync();
    }

    public async Task<bool> MarkUserAnnouncementAsReadAsync(
        string portalZone,
        string userId,
        int announcementId)
    {
        var audiences = ResolveAudiences(portalZone);
        var canReadAnnouncement = await Context.PortalAnnouncements
            .AsNoTracking()
            .AnyAsync(item =>
                item.Id == announcementId &&
                item.IsPublished &&
                audiences.Contains(item.TargetAudience));

        if (!canReadAnnouncement)
        {
            return false;
        }

        var existingRead = await Context.PortalAnnouncementReads
            .FirstOrDefaultAsync(item =>
                item.PortalAnnouncementId == announcementId &&
                item.UserId == userId);

        if (existingRead is not null)
        {
            return true;
        }

        Context.PortalAnnouncementReads.Add(new PortalAnnouncementRead
        {
            PortalAnnouncementId = announcementId,
            UserId = userId,
            ReadAtUtc = DateTime.UtcNow
        });

        await Context.SaveChangesAsync();
        return true;
    }

    public async Task<IList<PortalAnnouncementListItemDto>> GetAnnouncementListAsync()
    {
        return await Context.PortalAnnouncements
            .AsNoTracking()
            .OrderByDescending(item => item.CreateDatetimeAt)
            .Select(item => new PortalAnnouncementListItemDto
            {
                Id = item.Id,
                Title = item.Title,
                Body = item.Body,
                ImageUrl = item.ImageUrl,
                IsPublished = item.IsPublished,
                PublishedAtUtc = item.PublishedAtUtc,
                TargetAudience = (int)item.TargetAudience,
                TargetAudienceLabel = GetTargetAudienceLabel(item.TargetAudience),
                AuthorName = item.AuthorWorker == null
                    ? string.Empty
                    : item.AuthorWorker.FirstName + " " + item.AuthorWorker.LastName
            })
            .ToListAsync();
    }

    public async Task<PortalAnnouncementFormDto?> GetAnnouncementFormAsync(int id)
    {
        return await Context.PortalAnnouncements
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new PortalAnnouncementFormDto
            {
                Id = item.Id,
                Title = item.Title,
                Body = item.Body,
                ImageUrl = item.ImageUrl,
                IsPublished = item.IsPublished,
                PublishedAtUtc = item.PublishedAtUtc,
                TargetAudience = (int)item.TargetAudience,
                AuthorName = item.AuthorWorker == null
                    ? string.Empty
                    : item.AuthorWorker.FirstName + " " + item.AuthorWorker.LastName
            })
            .FirstOrDefaultAsync();
    }

    public async Task<PortalAnnouncementFormDto> CreateAnnouncementAsync(
        CreatePortalAnnouncementRequest request,
        int? authorWorkerId)
    {
        var now = DateTime.UtcNow;
        var announcement = new PortalAnnouncement
        {
            Title = request.Title.Trim(),
            Body = request.Body.Trim(),
            ImageUrl = request.ImageUrl.Trim(),
            IsPublished = request.IsPublished,
            PublishedAtUtc = request.IsPublished ? now : null,
            TargetAudience = ParseTargetAudience(request.TargetAudience),
            AuthorWorkerId = authorWorkerId
        };

        Context.PortalAnnouncements.Add(announcement);
        await Context.SaveChangesAsync();

        return await GetAnnouncementFormAsync(announcement.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego komunikatu.");
    }

    public async Task<PortalAnnouncementFormDto?> UpdateAnnouncementAsync(UpdatePortalAnnouncementRequest request)
    {
        var announcement = await Context.PortalAnnouncements
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (announcement is null)
        {
            return null;
        }

        var wasPublished = announcement.IsPublished;
        announcement.Title = request.Title.Trim();
        announcement.Body = request.Body.Trim();
        announcement.ImageUrl = request.ImageUrl.Trim();
        announcement.IsPublished = request.IsPublished;
        announcement.TargetAudience = ParseTargetAudience(request.TargetAudience);

        if (request.IsPublished && !wasPublished)
        {
            announcement.PublishedAtUtc = DateTime.UtcNow;
        }
        else if (!request.IsPublished)
        {
            announcement.PublishedAtUtc = null;
        }

        await Context.SaveChangesAsync();
        return await GetAnnouncementFormAsync(announcement.Id);
    }

    public async Task DeleteAnnouncementAsync(int id)
    {
        var announcement = await Context.PortalAnnouncements
            .FirstOrDefaultAsync(item => item.Id == id);

        if (announcement is null)
        {
            return;
        }

        announcement.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    public async Task<IList<PortalNewsArticleListItemDto>> GetNewsArticleListAsync()
    {
        return await Context.PortalNewsArticles
            .AsNoTracking()
            .OrderByDescending(item => item.CreateDatetimeAt)
            .Select(item => new PortalNewsArticleListItemDto
            {
                Id = item.Id,
                Title = item.Title,
                Summary = item.Summary,
                Body = item.Body,
                IsFeatured = item.IsFeatured,
                IsPublished = item.IsPublished,
                PublishedAtUtc = item.PublishedAtUtc,
                ImageUrl = item.ImageUrl,
                ImageOrientation = NormalizeNewsImageOrientation(item.ImageOrientation),
                LinkUrl = item.LinkUrl,
                AuthorName = item.AuthorWorker == null
                    ? string.Empty
                    : item.AuthorWorker.FirstName + " " + item.AuthorWorker.LastName
            })
            .ToListAsync();
    }

    public async Task<PortalNewsArticleFormDto?> GetNewsArticleFormAsync(int id)
    {
        return await Context.PortalNewsArticles
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new PortalNewsArticleFormDto
            {
                Id = item.Id,
                Title = item.Title,
                Summary = item.Summary,
                Body = item.Body,
                ImageUrl = item.ImageUrl,
                ImageOrientation = NormalizeNewsImageOrientation(item.ImageOrientation),
                LinkUrl = item.LinkUrl,
                IsFeatured = item.IsFeatured,
                IsPublished = item.IsPublished,
                PublishedAtUtc = item.PublishedAtUtc,
                AuthorName = item.AuthorWorker == null
                    ? string.Empty
                    : item.AuthorWorker.FirstName + " " + item.AuthorWorker.LastName
            })
            .FirstOrDefaultAsync();
    }

    public async Task<IList<PortalPublishedNewsArticleDto>> GetPublishedNewsArticleListAsync()
    {
        return await Context.PortalNewsArticles
            .AsNoTracking()
            .Where(item => item.IsPublished)
            .OrderByDescending(item => item.IsFeatured)
            .ThenByDescending(item => item.PublishedAtUtc ?? item.CreateDatetimeAt)
            .ThenByDescending(item => item.Id)
            .Select(item => new PortalPublishedNewsArticleDto
            {
                Id = item.Id,
                Title = item.Title,
                Summary = item.Summary,
                Body = item.Body,
                ImageUrl = item.ImageUrl,
                ImageOrientation = NormalizeNewsImageOrientation(item.ImageOrientation),
                LinkUrl = item.LinkUrl,
                IsFeatured = item.IsFeatured,
                PublishedAtUtc = item.PublishedAtUtc,
                AuthorName = item.AuthorWorker == null
                    ? string.Empty
                    : item.AuthorWorker.FirstName + " " + item.AuthorWorker.LastName
            })
            .ToListAsync();
    }

    public async Task<PortalPublishedNewsArticleDto?> GetPublishedNewsArticleAsync(int id)
    {
        return await Context.PortalNewsArticles
            .AsNoTracking()
            .Where(item => item.Id == id && item.IsPublished)
            .Select(item => new PortalPublishedNewsArticleDto
            {
                Id = item.Id,
                Title = item.Title,
                Summary = item.Summary,
                Body = item.Body,
                ImageUrl = item.ImageUrl,
                ImageOrientation = NormalizeNewsImageOrientation(item.ImageOrientation),
                LinkUrl = item.LinkUrl,
                IsFeatured = item.IsFeatured,
                PublishedAtUtc = item.PublishedAtUtc,
                AuthorName = item.AuthorWorker == null
                    ? string.Empty
                    : item.AuthorWorker.FirstName + " " + item.AuthorWorker.LastName
            })
            .FirstOrDefaultAsync();
    }

    public async Task<PortalNewsArticleFormDto> CreateNewsArticleAsync(
        CreatePortalNewsArticleRequest request,
        int? authorWorkerId)
    {
        var now = DateTime.UtcNow;
        var article = new PortalNewsArticle
        {
            Title = request.Title.Trim(),
            Summary = request.Summary.Trim(),
            Body = request.Body.Trim(),
            ImageUrl = request.ImageUrl.Trim(),
            ImageOrientation = NormalizeNewsImageOrientation(request.ImageOrientation),
            LinkUrl = request.LinkUrl.Trim(),
            IsFeatured = request.IsFeatured,
            IsPublished = request.IsPublished,
            PublishedAtUtc = request.IsPublished ? now : null,
            AuthorWorkerId = authorWorkerId
        };

        Context.PortalNewsArticles.Add(article);
        await Context.SaveChangesAsync();

        return await GetNewsArticleFormAsync(article.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonej aktualnosci.");
    }

    public async Task<PortalNewsArticleFormDto?> UpdateNewsArticleAsync(UpdatePortalNewsArticleRequest request)
    {
        var article = await Context.PortalNewsArticles
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (article is null)
        {
            return null;
        }

        var wasPublished = article.IsPublished;
        article.Title = request.Title.Trim();
        article.Summary = request.Summary.Trim();
        article.Body = request.Body.Trim();
        article.ImageUrl = request.ImageUrl.Trim();
        article.ImageOrientation = NormalizeNewsImageOrientation(request.ImageOrientation);
        article.LinkUrl = request.LinkUrl.Trim();
        article.IsFeatured = request.IsFeatured;
        article.IsPublished = request.IsPublished;

        if (request.IsPublished && !wasPublished)
        {
            article.PublishedAtUtc = DateTime.UtcNow;
        }
        else if (!request.IsPublished)
        {
            article.PublishedAtUtc = null;
        }

        await Context.SaveChangesAsync();
        return await GetNewsArticleFormAsync(article.Id);
    }

    public async Task DeleteNewsArticleAsync(int id)
    {
        var article = await Context.PortalNewsArticles
            .FirstOrDefaultAsync(item => item.Id == id);

        if (article is null)
        {
            return;
        }

        article.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    private static PortalContentTargetAudience[] ResolveAudiences(string portalZone)
    {
        return portalZone switch
        {
            PortalZoneNames.Employee => new[]
            {
                PortalContentTargetAudience.All,
                PortalContentTargetAudience.Employee
            },
            PortalZoneNames.Student => new[]
            {
                PortalContentTargetAudience.All,
                PortalContentTargetAudience.Student
            },
            _ => new[]
            {
                PortalContentTargetAudience.All,
                PortalContentTargetAudience.Employee,
                PortalContentTargetAudience.Student
            }
        };
    }

    private static PortalContentTargetAudience ParseTargetAudience(int targetAudience)
    {
        return Enum.IsDefined(typeof(PortalContentTargetAudience), targetAudience)
            ? (PortalContentTargetAudience)targetAudience
            : PortalContentTargetAudience.All;
    }

    private static string GetTargetAudienceLabel(PortalContentTargetAudience targetAudience)
    {
        return targetAudience switch
        {
            PortalContentTargetAudience.Employee => "Pracownicy",
            PortalContentTargetAudience.Student => "Studenci",
            _ => "Wszyscy"
        };
    }

    private static string NormalizeNewsImageOrientation(string? imageOrientation)
    {
        return string.Equals(imageOrientation, "vertical", StringComparison.OrdinalIgnoreCase)
            ? "vertical"
            : "horizontal";
    }
}
