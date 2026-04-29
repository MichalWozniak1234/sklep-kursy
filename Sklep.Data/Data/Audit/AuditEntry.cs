using Microsoft.EntityFrameworkCore.ChangeTracking;

namespace Sklep.Data.Data.Audit;

internal sealed class AuditEntry
{
    public AuditEntry(EntityEntry entry)
    {
        Entry = entry;
    }

    public EntityEntry Entry { get; }
    public string ActionType { get; set; } = string.Empty;
    public string EntityName { get; set; } = string.Empty;
    public Dictionary<string, object?> KeyValues { get; } = new();
    public Dictionary<string, object?> OldValues { get; } = new();
    public Dictionary<string, object?> NewValues { get; } = new();
    public List<PropertyEntry> TemporaryProperties { get; } = new();

    public bool HasTemporaryProperties => TemporaryProperties.Count > 0;

    public AuditLog ToAuditLog(DateTime occurredAtUtc, string? actorUserId, string? actorEmail)
    {
        return new AuditLog
        {
            OccurredAtUtc = occurredAtUtc,
            ActorUserId = actorUserId,
            ActorEmail = actorEmail,
            ActionType = ActionType,
            EntityName = EntityName,
            EntityId = string.Join("|", KeyValues.OrderBy(item => item.Key).Select(item => $"{item.Key}={item.Value}")),
            OldValuesJson = OldValues.Count == 0 ? null : System.Text.Json.JsonSerializer.Serialize(OldValues),
            NewValuesJson = NewValues.Count == 0 ? null : System.Text.Json.JsonSerializer.Serialize(NewValues)
        };
    }
}
