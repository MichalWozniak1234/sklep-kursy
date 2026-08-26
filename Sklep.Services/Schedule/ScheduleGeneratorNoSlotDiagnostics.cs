using Sklep.Models.DTO.Schedule;

namespace Sklep.Services.Schedule;

public sealed class ScheduleGeneratorNoSlotDiagnostics
{
    public const string HolidaySkip = "HolidaySkip";
    public const string SameFormSameDay = "SameFormSameDay";
    public const string OnlineTimeNotAllowed = "OnlineTimeNotAllowed";
    public const string OutOfRange = "OutOfRange";
    public const int MaxSampleMessages = 2;

    private readonly Dictionary<string, ReasonBucket> _reasons = new(StringComparer.Ordinal);
    private bool _slotLimitHit;

    public bool SlotLimitHit => _slotLimitHit;

    public void RecordSkip(string kind)
    {
        GetOrAdd(kind).Count++;
    }

    public void RecordValidationConflicts(IEnumerable<ScheduleConflictItemDto> conflicts)
    {
        foreach (var conflict in conflicts)
        {
            if (string.IsNullOrWhiteSpace(conflict.Kind))
            {
                continue;
            }

            var bucket = GetOrAdd(conflict.Kind);
            bucket.Count++;
            if (bucket.Samples.Count >= MaxSampleMessages
                || string.IsNullOrWhiteSpace(conflict.Message)
                || bucket.Samples.Contains(conflict.Message))
            {
                continue;
            }

            bucket.Samples.Add(conflict.Message);
        }
    }

    public void RecordSlotLimitHit()
    {
        _slotLimitHit = true;
    }

    public string FormatMessage(string courseCode, string formName, int durationMinutes)
    {
        var header =
            $"Nie znaleziono wolnego terminu dla formy {formName} ({durationMinutes} min) kursu {courseCode}.";

        var lines = _reasons
            .OrderByDescending(pair => pair.Value.Count)
            .ThenBy(pair => pair.Key, StringComparer.Ordinal)
            .Select(pair => FormatReasonLine(pair.Key, pair.Value))
            .ToList();

        if (_slotLimitHit)
        {
            lines.Add("- Osiągnięto limit 1200 sprawdzeń");
        }

        if (lines.Count == 0)
        {
            return header;
        }

        return header + "\nPrzyczyny odrzucenia kandydatów:\n" + string.Join("\n", lines);
    }

    public static string AppendCourseCode(string message, string? courseCode)
    {
        if (string.IsNullOrWhiteSpace(courseCode)
            || message.Contains(courseCode, StringComparison.Ordinal))
        {
            return message;
        }

        var trimmed = message.TrimEnd();
        if (trimmed.EndsWith('?'))
        {
            return $"{trimmed.TrimEnd('?').TrimEnd()} (kurs {courseCode})?";
        }

        return $"{trimmed.TrimEnd('.')} (kurs {courseCode}).";
    }

    private ReasonBucket GetOrAdd(string kind)
    {
        if (!_reasons.TryGetValue(kind, out var bucket))
        {
            bucket = new ReasonBucket();
            _reasons[kind] = bucket;
        }

        return bucket;
    }

    private static string FormatReasonLine(string kind, ReasonBucket bucket)
    {
        var label = ReasonLabel(kind);
        if (bucket.Samples.Count == 0)
        {
            return $"- {label} ({bucket.Count})";
        }

        return $"- {label} ({bucket.Count}): m.in. {string.Join("; ", bucket.Samples)}";
    }

    private static string ReasonLabel(string kind) =>
        kind switch
        {
            HolidaySkip => "Dzień wolny",
            SameFormSameDay => "Ta sama forma kursu już w tym dniu",
            OnlineTimeNotAllowed => "Niedozwolona godzina startu dla kursu online",
            OutOfRange => "Termin poza zakresem generatora (w tym po wykładzie lub poza semestrem)",
            "Room" => "Kolizja sali",
            "Lecturer" => "Kolizja prowadzącego",
            "Course" => "Podwójna rezerwacja kursu",
            "Student" => "Kolizja u studenta",
            "RoomCapacity" => "Za mała sala",
            "RemoteAllowedTime" => "Niedozwolony termin zdalny",
            "WeekendStationary" => "Zajęcia stacjonarne w weekend",
            "Holiday" => "Dzień wolny",
            _ => kind
        };

    private sealed class ReasonBucket
    {
        public int Count { get; set; }
        public List<string> Samples { get; } = [];
    }
}
