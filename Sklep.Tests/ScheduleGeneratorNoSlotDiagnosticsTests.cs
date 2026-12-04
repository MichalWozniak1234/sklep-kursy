using Sklep.Models.DTO.Schedule;
using Sklep.Services.Schedule;
using Xunit;

namespace Sklep.Tests;

public class ScheduleGeneratorNoSlotDiagnosticsTests
{
    [Fact]
    public void FormatMessage_without_reasons_returns_header_with_course_code()
    {
        var diagnostics = new ScheduleGeneratorNoSlotDiagnostics();

        var message = diagnostics.FormatMessage("CRS-0593", "Wykład", 135);

        Assert.Equal(
            "Nie znaleziono wolnego terminu dla formy Wykład (135 min) kursu CRS-0593.",
            message);
    }

    [Fact]
    public void FormatMessage_orders_reasons_by_count_and_puts_slot_limit_last()
    {
        var diagnostics = new ScheduleGeneratorNoSlotDiagnostics();
        diagnostics.RecordSkip(ScheduleGeneratorNoSlotDiagnostics.SameFormSameDay);
        diagnostics.RecordSkip(ScheduleGeneratorNoSlotDiagnostics.SameFormSameDay);
        diagnostics.RecordValidationConflicts(
        [
            new ScheduleConflictItemDto
            {
                Kind = "Room",
                Message = "Kolizja sali miedzy spotkaniami: CRS-0593 (Wykład) oraz CRS-0005 (Laboratorium)."
            },
            new ScheduleConflictItemDto
            {
                Kind = "Room",
                Message = "Kolizja sali miedzy spotkaniami: CRS-0593 (Wykład) oraz CRS-0005 (Laboratorium)."
            },
            new ScheduleConflictItemDto
            {
                Kind = "Room",
                Message = "Kolizja sali miedzy spotkaniami: CRS-0593 (Wykład) oraz CRS-0017 (Ćwiczenia)."
            },
            new ScheduleConflictItemDto
            {
                Kind = "Lecturer",
                Message = "Kolizja prowadzacego miedzy spotkaniami: CRS-0593 (Wykład) oraz CRS-0008 (Wykład)."
            }
        ]);
        diagnostics.RecordSkip(ScheduleGeneratorNoSlotDiagnostics.HolidaySkip);
        diagnostics.RecordSlotLimitHit();

        var message = diagnostics.FormatMessage("CRS-0593", "Wykład", 135);

        var expected =
            "Nie znaleziono wolnego terminu dla formy Wykład (135 min) kursu CRS-0593.\n" +
            "Przyczyny odrzucenia kandydatów:\n" +
            "- Kolizja sali (3): m.in. Kolizja sali miedzy spotkaniami: CRS-0593 (Wykład) oraz CRS-0005 (Laboratorium).; Kolizja sali miedzy spotkaniami: CRS-0593 (Wykład) oraz CRS-0017 (Ćwiczenia).\n" +
            "- Ta sama forma kursu już w tym dniu (2)\n" +
            "- Dzień wolny (1)\n" +
            "- Kolizja prowadzącego (1): m.in. Kolizja prowadzacego miedzy spotkaniami: CRS-0593 (Wykład) oraz CRS-0008 (Wykład).\n" +
            "- Osiągnięto limit 1200 sprawdzeń";

        Assert.Equal(expected, message);
    }

    [Fact]
    public void RecordValidationConflicts_keeps_at_most_two_unique_samples()
    {
        var diagnostics = new ScheduleGeneratorNoSlotDiagnostics();
        diagnostics.RecordValidationConflicts(
        [
            new ScheduleConflictItemDto { Kind = "Student", Message = "pierwszy" },
            new ScheduleConflictItemDto { Kind = "Student", Message = "pierwszy" },
            new ScheduleConflictItemDto { Kind = "Student", Message = "drugi" },
            new ScheduleConflictItemDto { Kind = "Student", Message = "trzeci" }
        ]);

        var message = diagnostics.FormatMessage("CRS-1", "Laboratorium", 90);

        Assert.Contains("- Kolizja u studenta (4): m.in. pierwszy; drugi", message);
        Assert.DoesNotContain("trzeci", message);
    }

    [Fact]
    public void AppendCourseCode_adds_course_code_once()
    {
        var withCode = ScheduleGeneratorNoSlotDiagnostics.AppendCourseCode(
            "Forma Wykład nie ma przypisanego prowadzacego.",
            "CRS-0593");
        var alreadyPresent = ScheduleGeneratorNoSlotDiagnostics.AppendCourseCode(
            withCode,
            "CRS-0593");
        var question = ScheduleGeneratorNoSlotDiagnostics.AppendCourseCode(
            "Brak sali o wystarczajacej liczbie miejsc. Czy chcesz kontynuowac?",
            "CRS-0593");

        Assert.Equal("Forma Wykład nie ma przypisanego prowadzacego (kurs CRS-0593).", withCode);
        Assert.Equal(withCode, alreadyPresent);
        Assert.Equal(
            "Brak sali o wystarczajacej liczbie miejsc. Czy chcesz kontynuowac (kurs CRS-0593)?",
            question);
    }

    [Fact]
    public void AppendCourseCode_skips_empty_course_code()
    {
        const string message = "Brak zakresu dat semestru.";

        Assert.Equal(message, ScheduleGeneratorNoSlotDiagnostics.AppendCourseCode(message, null));
        Assert.Equal(message, ScheduleGeneratorNoSlotDiagnostics.AppendCourseCode(message, " "));
    }
}
