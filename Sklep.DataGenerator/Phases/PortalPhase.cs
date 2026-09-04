using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Tresci portalu oraz powiadomienia i odczyty ogloszen.
/// </summary>
internal static class PortalPhase
{
    public static void Run(GeneratorContext context)
    {
        context.Writer.Write(Announcements(context), "PortalAnnouncements");
        context.Writer.Write(NewsArticles(context), "PortalNewsArticles");
        context.Writer.Write(AnnouncementReads(context), "PortalAnnouncementReads");
        context.Writer.Write(Notifications(context), "PortalNotifications");
    }

    private static IEnumerable<PortalAnnouncement> Announcements(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.PortalAnnouncements, index =>
        {
            var isPublished = index % 8 != 0;
            var publishedAt = fake.PastDate(context.YearsBack);

            var entity = new PortalAnnouncement
            {
                Id = index,
                Title = $"Ogloszenie {index}: {fake.Text(3, 8)}",
                Body = fake.Text(40, 250),
                ImageUrl = index % 3 == 0 ? $"/uploads/portal-news/ogloszenie-{index:D5}.webp" : string.Empty,
                IsPublished = isPublished,
                PublishedAtUtc = isPublished ? publishedAt : null,
                TargetAudience = (PortalContentTargetAudience)(index % 3),
                AuthorWorkerId = (index - 1) % profile.Workers + 1
            };
            fake.Stamp(entity, publishedAt);
            return entity;
        });
    }

    private static IEnumerable<PortalNewsArticle> NewsArticles(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.PortalNewsArticles, index =>
        {
            var isPublished = index % 9 != 0;
            var publishedAt = fake.PastDate(context.YearsBack);

            var entity = new PortalNewsArticle
            {
                Id = index,
                Title = $"Aktualnosc {index}: {fake.Text(3, 9)}",
                Summary = fake.Text(10, 40),
                Body = fake.Text(60, 400),
                ImageUrl = $"/uploads/portal-news/news-{index:D5}.webp",
                ImageOrientation = index % 4 == 0 ? "vertical" : "horizontal",
                LinkUrl = index % 5 == 0 ? "https://example.local/aktualnosc" : string.Empty,
                IsFeatured = index % 20 == 0,
                IsPublished = isPublished,
                PublishedAtUtc = isPublished ? publishedAt : null,
                AuthorWorkerId = (index - 1) % profile.Workers + 1
            };
            fake.Stamp(entity, publishedAt);
            return entity;
        });
    }

    private static IEnumerable<PortalAnnouncementRead> AnnouncementReads(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;
        var students = profile.Students;
        var readsPerAnnouncement = Math.Min(profile.AnnouncementReadsPerAnnouncement, students);
        var id = 0;

        for (var announcement = 1; announcement <= profile.PortalAnnouncements; announcement++)
        {
            // Indeks unikalny (ogloszenie, uzytkownik) NIE jest filtrowany po IsDeleted,
            // wiec para musi byc unikalna bezwarunkowo. Kolejni czytelnicy to kolejni studenci.
            var offset = (int)((long)announcement * 131 % students);

            for (var slot = 0; slot < readsPerAnnouncement; slot++)
            {
                var student = (offset + slot) % students + 1;
                var readAt = fake.PastDate(3);

                var entity = new PortalAnnouncementRead
                {
                    Id = ++id,
                    PortalAnnouncementId = announcement,
                    UserId = layout.StudentUserId(student),
                    ReadAtUtc = readAt
                };
                fake.Stamp(entity, readAt);
                yield return entity;
            }
        }
    }

    private static IEnumerable<PortalNotification> Notifications(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;
        var totalTasks = layout.TotalDeliveries * VolumeProfile.TasksPerDelivery;
        var totalTests = profile.Courses * VolumeProfile.TestsPerCourse;

        return DictionaryPhase.Sequence(profile.PortalNotifications, index =>
        {
            // Powiadomienia trafiaja glownie do studentow, z silnym zageszczeniem
            // w ostatnich miesiacach - tak wyglada realny ruch w portalu.
            var student = (int)((long)index * 2_654_435_761L % profile.Students) + 1;
            var createdAt = fake.PastDate(2);
            var isRead = fake.Chance(0.6);
            var type = index % 4;

            var entity = new PortalNotification
            {
                Id = index,
                RecipientUserId = layout.StudentUserId(student),
                Title = TitleFor(type),
                Body = fake.Text(8, 40),
                Type = TypeFor(type),
                LinkUrl = $"/portal/powiadomienia/{index}",
                SourceType = TypeFor(type),
                SourceId = index,
                CourseId = type == 0 ? index % profile.Courses + 1 : null,
                CourseTaskId = type == 1 ? index % totalTasks + 1 : null,
                CourseTestId = type == 2 ? index % totalTests + 1 : null,
                OrderId = type == 3 ? index % profile.Orders + 1 : null,
                CreatedAtUtc = createdAt,
                ReadAtUtc = isRead ? createdAt.AddHours(fake.Next(1, 200)) : null
            };
            fake.Stamp(entity, createdAt);
            return entity;
        });
    }

    private static string TitleFor(int type) => type switch
    {
        0 => "Nowy material w kursie",
        1 => "Nowe zadanie do wykonania",
        2 => "Zbliza sie termin testu",
        _ => "Status zamowienia zmieniony"
    };

    private static string TypeFor(int type) => type switch
    {
        0 => "Course",
        1 => "CourseTask",
        2 => "CourseTest",
        _ => "Order"
    };
}
