using Sklep.Data.Data.Audit;
using Sklep.Data.Data.Security;
using Sklep.Data.Data.Sklep;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Dzienniki i tokeny. Tabele append-only bez soft-delete - ich rozmiar bardzo szybko
/// rosnie na produkcji, wiec sa jednym z najwazniejszych elementow testu.
/// </summary>
internal static class LogPhase
{
    private static readonly string[] AuditActions = ["Create", "Update", "Delete", "SoftDelete"];

    private static readonly string[] AuditEntities =
    [
        "Order", "Payment", "Enrollment", "Course", "StudentProfile", "StudyPlan",
        "Invoice", "StudentCharge", "CourseGroupMember", "User"
    ];

    private static readonly string[] SecurityEvents =
    [
        "Login", "Login", "Login", "Login", "Logout", "PasswordChange",
        "TokenRefresh", "LockedOut", "MobileLogin"
    ];

    public static void Run(GeneratorContext context)
    {
        context.Writer.Write(AuditLogs(context), "AuditLogs");
        context.Writer.Write(SecurityLogs(context), "SecurityLogs");
        context.Writer.Write(RefreshTokens(context), "RefreshTokens");
        context.Writer.Write(MobileLoginTickets(context), "MobileLoginTickets");
    }

    private static IEnumerable<AuditLog> AuditLogs(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.TopUp(context, "AuditLogs", profile.AuditLogs, index =>
        {
            var actor = (int)((long)index * 7919 % profile.TotalUsers) + 1;
            var entityName = AuditEntities[index % AuditEntities.Length];
            var action = AuditActions[index % AuditActions.Length];

            return new AuditLog
            {
                Id = index,
                OccurredAtUtc = fake.PastDate(3),
                ActorUserId = DataLayout.UserId(actor),
                ActorEmail = $"perfuser{actor:D7}@perf.local",
                ActionType = action,
                EntityName = entityName,
                EntityId = (index % 100_000 + 1).ToString(),
                OldValuesJson = action == "Create" ? null : $"{{\"Status\":{index % 5}}}",
                NewValuesJson = action == "Delete" ? null : $"{{\"Status\":{(index + 1) % 5}}}"
            };
        });
    }

    private static IEnumerable<SecurityLog> SecurityLogs(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.TopUp(context, "SecurityLogs", profile.SecurityLogs, index =>
        {
            var user = (int)((long)index * 2_654_435_761L % profile.TotalUsers) + 1;
            var isSuccessful = index % 9 != 0;

            return new SecurityLog
            {
                Id = index,
                OccurredAtUtc = fake.PastDate(3),
                EventType = SecurityEvents[index % SecurityEvents.Length],
                IsSuccessful = isSuccessful,
                UserId = DataLayout.UserId(user),
                UserNameOrEmail = $"perfuser{user:D7}@perf.local",
                FailureReason = isSuccessful ? null : "Nieprawidlowe haslo",
                IpAddress = $"10.{index % 255}.{index / 255 % 255}.{index % 200 + 1}",
                UserAgent = index % 3 == 0
                    ? "SklepMobile/1.0 (Android 14)"
                    : "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
            };
        });
    }

    private static IEnumerable<RefreshToken> RefreshTokens(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.TopUp(context, "RefreshTokens", profile.RefreshTokens, index =>
        {
            var user = (int)((long)index * 7919 % profile.TotalUsers) + 1;
            var createdAt = fake.PastDate(1);
            var isRevoked = index % 7 == 0;

            return new RefreshToken
            {
                Id = index,
                // Indeks unikalny na TokenHash.
                TokenHash = $"perf-refresh-{index:D12}",
                UserId = DataLayout.UserId(user),
                CreatedAtUtc = createdAt,
                ExpiresAtUtc = createdAt.AddDays(14),
                IdleExpiresAtUtc = createdAt.AddDays(7),
                RevokedAtUtc = isRevoked ? createdAt.AddHours(fake.Next(1, 200)) : null
            };
        });
    }

    private static IEnumerable<MobileLoginTicket> MobileLoginTickets(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.TopUp(context, "MobileLoginTickets", profile.MobileLoginTickets, index =>
        {
            var user = (int)((long)index * 2_654_435_761L % profile.TotalUsers) + 1;
            var createdAt = fake.PastDate(1);

            return new MobileLoginTicket
            {
                Id = index,
                // Indeks unikalny na CodeHash.
                CodeHash = $"perf-code-{index:D12}",
                UserId = DataLayout.UserId(user),
                State = $"state-{index:D10}",
                CodeChallenge = $"challenge-{index:D10}",
                RedirectUri = "sklepkursy://auth/callback",
                ExpiresAtUtc = createdAt.AddMinutes(10),
                CreatedAtUtc = createdAt,
                UsedAtUtc = index % 4 == 0 ? createdAt.AddMinutes(2) : null
            };
        });
    }
}
