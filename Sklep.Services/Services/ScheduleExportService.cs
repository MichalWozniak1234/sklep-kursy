using System.Globalization;
using System.Text;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Schedule;
using Sklep.Models.DTO.TimeGrids;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Services.Services;

public class ScheduleExportService : IScheduleExportService
{
    private readonly IScheduleRepository _scheduleRepository;
    private readonly ITimeGridRepository _timeGridRepository;

    public ScheduleExportService(
        IScheduleRepository scheduleRepository,
        ITimeGridRepository timeGridRepository)
    {
        _scheduleRepository = scheduleRepository;
        _timeGridRepository = timeGridRepository;
    }

    public async Task<ScheduleExportFileDto?> ExportPdfAsync(ScheduleExportRequest request)
    {
        var data = await BuildExportDataAsync(request);
        if (data is null)
        {
            return null;
        }

        return new ScheduleExportFileDto
        {
            Content = SchedulePdfRenderer.Render(data),
            ContentType = "application/pdf",
            FileName = BuildFileName("harmonogram", data, "pdf")
        };
    }

    public async Task<ScheduleExportFileDto?> ExportICalAsync(ScheduleExportRequest request)
    {
        var data = await BuildExportDataAsync(request);
        if (data is null)
        {
            return null;
        }

        return new ScheduleExportFileDto
        {
            Content = Encoding.UTF8.GetBytes(ScheduleICalRenderer.Render(data)),
            ContentType = "text/calendar; charset=utf-8",
            FileName = BuildFileName("harmonogram", data, "ics")
        };
    }

    private async Task<ScheduleExportData?> BuildExportDataAsync(ScheduleExportRequest request)
    {
        if (!await _scheduleRepository.SemesterExistsAsync(request.SemesterId))
        {
            return null;
        }

        var isTimeGridSemester = request.GridRangeMode == "TimeGridSemester" && request.TimeGridIds.Count > 0;
        var columns = isTimeGridSemester
            ? await BuildTimeGridColumnsAsync(request.SemesterId, request.TimeGridIds)
            : BuildDateColumns(request.DateFromUtc.Date, request.DateToUtc.Date.AddDays(-1));

        if (columns.Count == 0)
        {
            return new ScheduleExportData(
                request.SemesterId,
                request.SemesterName,
                request.GridRangeMode,
                request.ViewMode,
                request.DateFromUtc,
                request.DateToUtc,
                columns,
                [],
                request.FilterSummary);
        }

        var rangeStart = isTimeGridSemester
            ? columns.Min(column => column.Date).ToDateTime(TimeOnly.MinValue)
            : request.DateFromUtc.Date;
        var rangeEnd = isTimeGridSemester
            ? columns.Max(column => column.Date).AddDays(1).ToDateTime(TimeOnly.MinValue)
            : request.DateToUtc.Date;

        var timeGridIdsForQuery = isTimeGridSemester ? null : ToReadOnlyList(request.TimeGridIds);
        var meetings = (await _scheduleRepository.GetMeetingsForRangeAsync(
            request.SemesterId,
            rangeStart,
            rangeEnd,
            ToReadOnlyList(request.CourseIds),
            ToReadOnlyList(request.CourseGroupIds),
            ToReadOnlyList(request.StudentGroupIds),
            ToReadOnlyList(request.StudentProfileIds),
            ToReadOnlyList(request.LecturerIds),
            ToReadOnlyList(request.RoomIds),
            ToReadOnlyList(request.Statuses),
            timeGridIdsForQuery)).Meetings;

        var columnDateSet = columns.Select(column => column.Date).ToHashSet();
        meetings = meetings
            .Where(meeting => columnDateSet.Contains(DateOnly.FromDateTime(meeting.StartAt)))
            .ToList();

        if (isTimeGridSemester)
        {
            var expandedGridIds = await ExpandTimeGridIdsWithDescendantsAsync(request.SemesterId, request.TimeGridIds);
            meetings = meetings
                .Where(meeting => !meeting.TimeGridId.HasValue || expandedGridIds.Contains(meeting.TimeGridId.Value))
                .ToList();
        }

        if (request.DeliveryModeId.HasValue)
        {
            meetings = meetings
                .Where(meeting => meeting.DeliveryModeId == request.DeliveryModeId.Value)
                .ToList();
        }

        return new ScheduleExportData(
            request.SemesterId,
            request.SemesterName,
            request.GridRangeMode,
            request.ViewMode,
            rangeStart,
            rangeEnd,
            columns,
            meetings.OrderBy(meeting => meeting.StartAt).ThenBy(meeting => meeting.CourseCode).ToList(),
            request.FilterSummary);
    }

    private async Task<IList<ScheduleExportColumn>> BuildTimeGridColumnsAsync(
        int semesterId,
        IList<int> timeGridIds)
    {
        var calendars = new List<TimeGridCalendarDto>();
        foreach (var id in timeGridIds.Distinct())
        {
            var calendar = await _timeGridRepository.GetCalendarAsync(id, semesterId);
            if (calendar is not null)
            {
                calendars.Add(calendar);
            }
        }

        return calendars
            .SelectMany(calendar => calendar.Columns)
            .GroupBy(column => column.Date)
            .OrderBy(group => group.Key)
            .Select(group =>
            {
                var rangeNames = group
                    .Select(column => column.RangeName)
                    .Where(name => !string.IsNullOrWhiteSpace(name))
                    .Distinct()
                    .ToList();
                var date = group.Key;
                var label = $"{FormatDayShort(date)} {date:dd.MM}";
                if (rangeNames.Count > 0)
                {
                    label += $" ({string.Join(" / ", rangeNames)})";
                }

                return new ScheduleExportColumn(date, label);
            })
            .ToList();
    }

    private static IList<ScheduleExportColumn> BuildDateColumns(DateTime from, DateTime to)
    {
        if (to < from)
        {
            return [];
        }

        var result = new List<ScheduleExportColumn>();
        for (var date = from.Date; date <= to.Date; date = date.AddDays(1))
        {
            var dateOnly = DateOnly.FromDateTime(date);
            result.Add(new ScheduleExportColumn(dateOnly, $"{FormatDayShort(dateOnly)} {dateOnly:dd.MM}"));
        }

        return result;
    }

    private async Task<HashSet<int>> ExpandTimeGridIdsWithDescendantsAsync(int semesterId, IList<int> selectedIds)
    {
        var expanded = selectedIds.Distinct().ToHashSet();
        var grids = await _timeGridRepository.GetAllAsync(semesterId);
        var changed = true;
        while (changed)
        {
            changed = false;
            foreach (var grid in grids)
            {
                if (grid.ParentTimeGridId.HasValue &&
                    expanded.Contains(grid.ParentTimeGridId.Value) &&
                    expanded.Add(grid.Id))
                {
                    changed = true;
                }
            }
        }

        return expanded;
    }

    private static IReadOnlyList<int>? ToReadOnlyList(IList<int> values) =>
        values.Count > 0 ? values.Distinct().ToList() : null;

    private static string FormatDayShort(DateOnly date)
    {
        var day = date.ToDateTime(TimeOnly.MinValue).ToString("ddd", new CultureInfo("pl-PL"));
        return day.Length == 0 ? "" : char.ToUpperInvariant(day[0]) + day[1..];
    }

    private static string BuildFileName(string prefix, ScheduleExportData data, string extension)
    {
        var from = data.Columns.Count > 0 ? data.Columns.Min(column => column.Date) : DateOnly.FromDateTime(data.RangeStart);
        var to = data.Columns.Count > 0 ? data.Columns.Max(column => column.Date) : DateOnly.FromDateTime(data.RangeEnd);
        return $"{prefix}_{from:yyyy-MM-dd}_{to:yyyy-MM-dd}.{extension}";
    }
}

public sealed record ScheduleExportColumn(DateOnly Date, string Label);

public sealed record ScheduleExportData(
    int SemesterId,
    string SemesterName,
    string GridRangeMode,
    string ViewMode,
    DateTime RangeStart,
    DateTime RangeEnd,
    IList<ScheduleExportColumn> Columns,
    IList<ScheduleMeetingDto> Meetings,
    IList<string> FilterSummary);

internal static class ScheduleICalRenderer
{
    public static string Render(ScheduleExportData data)
    {
        var sb = new StringBuilder();
        sb.AppendLine("BEGIN:VCALENDAR");
        sb.AppendLine("VERSION:2.0");
        sb.AppendLine("PRODID:-//Sklep Kursy//Schedule//PL");
        sb.AppendLine("CALSCALE:GREGORIAN");
        sb.AppendLine("METHOD:PUBLISH");

        foreach (var meeting in data.Meetings)
        {
            sb.AppendLine("BEGIN:VEVENT");
            sb.AppendLine(Fold($"UID:course-meeting-{meeting.Id}@sklep-kursy"));
            sb.AppendLine($"DTSTAMP:{FormatIcalDate(DateTime.UtcNow)}");
            sb.AppendLine($"DTSTART:{FormatIcalDate(meeting.StartAt)}");
            sb.AppendLine($"DTEND:{FormatIcalDate(meeting.EndAt)}");
            sb.AppendLine(Fold($"SUMMARY:{EscapeIcal(BuildEventSummary(meeting))}"));
            if (!string.IsNullOrWhiteSpace(meeting.RoomName))
            {
                sb.AppendLine(Fold($"LOCATION:{EscapeIcal(meeting.RoomName)}"));
            }
            sb.AppendLine(Fold($"STATUS:{MapIcalStatus(meeting.Status)}"));
            sb.AppendLine(Fold($"DESCRIPTION:{EscapeIcal(BuildDescription(meeting))}"));
            sb.AppendLine("END:VEVENT");
        }

        sb.AppendLine("END:VCALENDAR");
        return sb.ToString();
    }

    private static string BuildDescription(ScheduleMeetingDto meeting)
    {
        // Godzina: DTSTART/DTEND, sala: LOCATION — bez powtórzeń tutaj i w SUMMARY.
        var parts = new List<string>
        {
            $"Kurs: {meeting.CourseCode} - {meeting.CourseTitle}",
            $"Forma: {meeting.CourseDeliveryFormName}",
            $"Status: {ScheduleExportText.StatusLabel(meeting.Status)}"
        };
        var statusPrefix = ScheduleExportText.StatusPrefix(meeting.Status).Trim();
        if (!string.IsNullOrWhiteSpace(statusPrefix))
        {
            parts.Insert(0, statusPrefix);
        }
        if (!string.IsNullOrWhiteSpace(meeting.TimeGridName))
        {
            parts.Add($"Siatka: {meeting.TimeGridName}");
        }
        if (!string.IsNullOrWhiteSpace(meeting.Topic))
        {
            parts.Add($"Temat: {meeting.Topic}");
        }
        if (!string.IsNullOrWhiteSpace(meeting.Notes))
        {
            parts.Add($"Notatki: {meeting.Notes}");
        }
        if (!string.IsNullOrWhiteSpace(meeting.CancellationReason))
        {
            parts.Add($"Powód odwołania: {meeting.CancellationReason}");
        }
        if (!string.IsNullOrWhiteSpace(meeting.ChangeReason))
        {
            parts.Add($"Powód zmiany: {meeting.ChangeReason}");
        }

        // Prawdziwe \n — EscapeIcal zamieni je na sekwencję \n wg RFC 5545 (tekst wieloliniowy w DESCRIPTION).
        // string.Join("\\n", ...) dawał dosłowny backslash+n w pliku i w kalendarzu widać było "\n".
        return string.Join("\n", parts);
    }

    /// <summary>
    /// Widoczny blok wydarzenia (SUMMARY), wielolinijkowy TEXT (RFC 5545 — bez HTML/pogrubień w treści).
    /// Linia 1: status i kod kursu razem; linia 2: pełna nazwa; pusta linia; na dole prowadzący.
    /// Godzina i sala tylko w DTSTART/DTEND oraz LOCATION — bez powtórki w SUMMARY.
    /// </summary>
    private static string BuildEventSummary(ScheduleMeetingDto meeting)
    {
        var title = string.IsNullOrWhiteSpace(meeting.CourseTitle)
            ? "—"
            : meeting.CourseTitle.Trim();

        var code = string.IsNullOrWhiteSpace(meeting.CourseCode)
            ? "—"
            : meeting.CourseCode.Trim();

        var lecturer = string.IsNullOrWhiteSpace(meeting.LecturerFullName)
            ? "—"
            : meeting.LecturerFullName.Trim();

        return string.Join(
            "\n",
            $"{EventSummaryStatusHeadline(meeting.Status)} · {code}",
            title,
            "",
            lecturer);
    }

    private static string EventSummaryStatusHeadline(int status) => status switch
    {
        0 => "Zaplanowane",
        1 => "Odwołane",
        2 => "Zakończone",
        3 => "Przełożone",
        _ => $"Status ({status})"
    };

    private static string MapIcalStatus(int status) => status switch
    {
        1 => "CANCELLED",
        _ => "CONFIRMED"
    };

    private static string FormatIcalDate(DateTime date) =>
        date.ToUniversalTime().ToString("yyyyMMdd'T'HHmmss'Z'", CultureInfo.InvariantCulture);

    private static string EscapeIcal(string value) =>
        value
            .Replace("\\", "\\\\")
            .Replace(";", "\\;")
            .Replace(",", "\\,")
            .Replace("\r\n", "\\n")
            .Replace("\n", "\\n");

    private static string Fold(string line)
    {
        const int max = 72;
        if (line.Length <= max)
        {
            return line;
        }

        var sb = new StringBuilder();
        var index = 0;
        while (index < line.Length)
        {
            var length = Math.Min(max, line.Length - index);
            if (index > 0)
            {
                sb.Append("\r\n ");
            }
            sb.Append(line, index, length);
            index += length;
        }

        return sb.ToString();
    }
}

internal static class SchedulePdfRenderer
{
    public static byte[] Render(ScheduleExportData data)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        return Document.Create(document =>
        {
            AddCoverPage(document, data);
            foreach (var chunk in data.Columns.Chunk(7))
            {
                AddGridPage(document, data, chunk);
            }
            AddListPage(document, data);
        }).GeneratePdf();
    }

    private static void AddCoverPage(IDocumentContainer document, ScheduleExportData data)
    {
        document.Page(page =>
        {
            page.Size(PageSizes.A4.Landscape());
            page.Margin(32);
            page.DefaultTextStyle(TextStyle.Default.FontFamily("Arial").FontSize(10));
            page.Content().Column(column =>
            {
                column.Spacing(10);
                column.Item().Text("Harmonogram").FontSize(24).Bold();
                column.Item().Text($"Semestr: {DisplaySemester(data)}");
                column.Item().Text($"Zakres: {DisplayDateRange(data)}");
                column.Item().Text($"Wygenerowano: {DateTime.Now:dd.MM.yyyy HH:mm}");
                column.Item().Text($"Liczba spotkań: {data.Meetings.Count}").Bold();
                column.Item().PaddingTop(10).Text("Aktywne filtry").FontSize(14).Bold();

                if (data.FilterSummary.Count == 0)
                {
                    column.Item().Text("Brak dodatkowych filtrów.");
                }
                else
                {
                    foreach (var filter in data.FilterSummary)
                    {
                        column.Item().Text($"• {filter}");
                    }
                }
            });
        });
    }

    private static void AddGridPage(
        IDocumentContainer document,
        ScheduleExportData data,
        ScheduleExportColumn[] chunk)
    {
        var byDate = data.Meetings
            .GroupBy(meeting => DateOnly.FromDateTime(meeting.StartAt))
            .ToDictionary(group => group.Key, group => group.OrderBy(meeting => meeting.StartAt).ToList());

        document.Page(page =>
        {
            page.Size(PageSizes.A4.Landscape());
            page.Margin(22);
            page.DefaultTextStyle(TextStyle.Default.FontFamily("Arial").FontSize(8));
            page.Content().Column(column =>
            {
                column.Spacing(8);
                column.Item().Text($"Widok siatki: {DisplayDateRange(chunk)}").FontSize(14).Bold();
                column.Item().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        foreach (var _ in chunk)
                        {
                            columns.RelativeColumn();
                        }
                    });

                    foreach (var day in chunk)
                    {
                        table.Cell().Element(GridHeaderCell).Text(day.Label).Bold();
                    }

                    foreach (var day in chunk)
                    {
                        var rows = byDate.TryGetValue(day.Date, out var meetings) ? meetings : [];
                        table.Cell().Element(GridBodyCell).Column(cell =>
                        {
                            if (rows.Count == 0)
                            {
                                cell.Item().Text("Brak spotkań").FontColor(Colors.Grey.Darken1);
                                return;
                            }

                            foreach (var meeting in rows.Take(10))
                            {
                                cell.Item().PaddingBottom(4).Column(item =>
                                {
                                    item.Item().Text(StatusAwareTitle(meeting)).Bold().FontColor(StatusColor(meeting.Status));
                                    item.Item().Text($"{meeting.StartAt:HH:mm}-{meeting.EndAt:HH:mm} | {meeting.CourseCode}");
                                    item.Item().Text($"{meeting.RoomName} | {meeting.LecturerFullName}");
                                });
                            }
                            if (rows.Count > 10)
                            {
                                cell.Item().Text($"+ {rows.Count - 10} kolejnych").Italic();
                            }
                        });
                    }
                });
            });
        });
    }

    private static void AddListPage(IDocumentContainer document, ScheduleExportData data)
    {
        var rows = data.Meetings.OrderBy(meeting => meeting.StartAt).ToList();
        document.Page(page =>
        {
            page.Size(PageSizes.A4);
            page.Margin(24);
            page.DefaultTextStyle(TextStyle.Default.FontFamily("Arial").FontSize(8));
            page.Content().Column(column =>
            {
                column.Spacing(8);
                column.Item().Text("Lista spotkań").FontSize(14).Bold();
                if (rows.Count == 0)
                {
                    column.Item().Text("Brak spotkań dla wybranego widoku.");
                    return;
                }

                column.Item().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(70);
                        columns.ConstantColumn(62);
                        columns.RelativeColumn(2.2f);
                        columns.RelativeColumn(1.1f);
                        columns.RelativeColumn(1.1f);
                        columns.RelativeColumn(1.2f);
                        columns.ConstantColumn(78);
                    });

                    table.Header(header =>
                    {
                        Header(header.Cell(), "Data");
                        Header(header.Cell(), "Godzina");
                        Header(header.Cell(), "Kurs");
                        Header(header.Cell(), "Forma");
                        Header(header.Cell(), "Sala");
                        Header(header.Cell(), "Prowadzący");
                        Header(header.Cell(), "Status");
                    });

                    foreach (var meeting in rows)
                    {
                        Body(table.Cell(), $"{meeting.StartAt:dd.MM.yyyy}");
                        Body(table.Cell(), $"{meeting.StartAt:HH:mm}-{meeting.EndAt:HH:mm}");
                        Body(table.Cell(), $"{meeting.CourseCode} - {meeting.CourseTitle}");
                        Body(table.Cell(), meeting.CourseDeliveryFormName);
                        Body(table.Cell(), meeting.RoomName);
                        Body(table.Cell(), meeting.LecturerFullName);
                        Body(table.Cell(), ScheduleExportText.StatusLabel(meeting.Status), StatusColor(meeting.Status), true);
                    }
                });
            });
        });
    }

    private static string DisplaySemester(ScheduleExportData data) =>
        string.IsNullOrWhiteSpace(data.SemesterName) ? data.SemesterId.ToString(CultureInfo.InvariantCulture) : data.SemesterName;

    private static string DisplayDateRange(ScheduleExportData data) =>
        data.Columns.Count == 0
            ? $"{data.RangeStart:dd.MM.yyyy} - {data.RangeEnd:dd.MM.yyyy}"
            : DisplayDateRange(data.Columns);

    private static string DisplayDateRange(IEnumerable<ScheduleExportColumn> columns)
    {
        var list = columns.ToList();
        if (list.Count == 0)
        {
            return "";
        }
        return $"{list.Min(column => column.Date):dd.MM.yyyy} - {list.Max(column => column.Date):dd.MM.yyyy}";
    }

    private static string Trim(string value, int max) =>
        value.Length <= max ? value : value[..Math.Max(0, max - 3)] + "...";

    private static string StatusAwareTitle(ScheduleMeetingDto meeting)
    {
        var prefix = ScheduleExportText.StatusPrefix(meeting.Status);
        return $"{prefix}{meeting.CourseDeliveryFormName}";
    }

    private static string StatusColor(int status) => status switch
    {
        1 => "#e8328a",
        3 => "#7b8797",
        _ => Colors.Black
    };

    private static IContainer GridHeaderCell(IContainer container) =>
        container.Border(1).BorderColor(Colors.Grey.Lighten1).Background(Colors.Grey.Lighten3).Padding(4);

    private static IContainer GridBodyCell(IContainer container) =>
        container.Border(1).BorderColor(Colors.Grey.Lighten1).MinHeight(360).Padding(4);

    private static void Header(IContainer container, string text) =>
        container.BorderBottom(1).BorderColor(Colors.Grey.Darken1).Padding(3).Text(text).Bold();

    private static void Body(IContainer container, string text, string? color = null, bool bold = false)
    {
        var descriptor = container.BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten2).Padding(3).Text(text);
        if (!string.IsNullOrWhiteSpace(color))
        {
            descriptor.FontColor(color);
        }
        if (bold)
        {
            descriptor.Bold();
        }
    }
}

internal static class ScheduleExportText
{
    public static string StatusLabel(int status) => status switch
    {
        0 => "Zaplanowane",
        1 => "!!! ODWOŁANE !!!",
        2 => "Zakończone",
        3 => "!!! PRZEŁOŻONE !!!",
        _ => $"Status {status}"
    };

    public static string StatusPrefix(int status) => status switch
    {
        1 => "!!! ODWOŁANE !!! ",
        3 => "!!! PRZEŁOŻONE !!! ",
        _ => ""
    };
}
