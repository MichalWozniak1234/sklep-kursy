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
                Body = item.Body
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
                IsFeatured = item.IsFeatured,
                IsPublished = item.IsPublished,
                PublishedAtUtc = item.PublishedAtUtc,
                ImageUrl = item.ImageUrl,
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
                IsFeatured = item.IsFeatured,
                IsPublished = item.IsPublished,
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
}
