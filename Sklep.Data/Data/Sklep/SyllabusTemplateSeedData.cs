using Sklep.Models.Syllabus;

namespace Sklep.Data.Data.Sklep;

public static class SyllabusTemplateSeedData
{
    public static void Initialize(SklepDbContext context)
    {
        EnsureSection(context, SyllabusSectionKeys.Ects, "Podział ECTS", SyllabusSectionKind.EctsBreakdown, 10);
        EnsureSection(context, SyllabusSectionKeys.Description, "Opis przedmiotu", SyllabusSectionKind.RichText, 20);
        EnsureSection(
            context,
            SyllabusSectionKeys.LiteratureBasic,
            "Wykaz literatury podstawowej",
            SyllabusSectionKind.LiteratureList,
            30);
        EnsureSection(
            context,
            SyllabusSectionKeys.LiteratureAdditional,
            "Wykaz literatury uzupełniającej",
            SyllabusSectionKind.LiteratureList,
            40);
        EnsureSection(
            context,
            SyllabusSectionKeys.LearningOutcomes,
            "Efekty kierunkowe",
            SyllabusSectionKind.LearningOutcomes,
            50);
        EnsureSection(
            context,
            SyllabusSectionKeys.ProgramContent,
            "Treści programowe",
            SyllabusSectionKind.ProgramContent,
            60);
        EnsureSection(
            context,
            SyllabusSectionKeys.TeachingMethods,
            "Metody dydaktyczne",
            SyllabusSectionKind.TeachingMethods,
            70);
        EnsureSection(
            context,
            SyllabusSectionKeys.TeachingTools,
            "Narzędzia dydaktyczne",
            SyllabusSectionKind.TeachingTools,
            80);
        EnsureSection(
            context,
            SyllabusSectionKeys.Assessment,
            "Formy i warunki zaliczenia przedmiotu",
            SyllabusSectionKind.Assessment,
            90);
        EnsureSection(
            context,
            SyllabusSectionKeys.Communication,
            "Komunikacja z prowadzącym",
            SyllabusSectionKind.RichText,
            100);

        EnsureScaleBand(context, 0, 50, 2.0m, "ndst", "F, FX", "0", 10);
        EnsureScaleBand(context, 51, 60, 3.0m, "dost", "E", "2,0", 20);
        EnsureScaleBand(context, 61, 70, 3.5m, "+dost", "D", "2,0", 30);
        EnsureScaleBand(context, 71, 78, 4.0m, "db", "C", "3,0", 40);
        EnsureScaleBand(context, 79, 86, 4.5m, "+db", "C", "3,0", 50);
        EnsureScaleBand(context, 87, 94, 5.0m, "bdb", "B", "4,0", 60);
        EnsureScaleBand(context, 95, 100, 5.5m, "celujący", "A", "4,0", 70);

        EnsureRule(
            context,
            "Do II terminu przystępują osoby, które nie zaliczyły przedmiotu w pierwszym terminie. Ocena z poprawki obejmuje wszystkie powyższe elementy. Poprawie podlega wyłącznie test pytań zamkniętych.",
            10);
        EnsureRule(
            context,
            "Konsekwencją nieetycznego zachowania, np. plagiatu, może być ocena 2,0 z modułu oraz zgłoszenie sprawy do Rzecznika Dyscyplinarnego.",
            20);
        EnsureRule(
            context,
            "Termin korekty punktów z zajęć warsztatowych (ćwiczenia, laboratoria, projekt) upływa na dzień przed wygenerowaniem protokołu końcowego.",
            30);
        EnsureRule(
            context,
            "Wnioski o przeniesienie osiągnięć z tego przedmiotu składa się w systemie wniosków w terminie aktywności tego szablonu.",
            40);

        context.SaveChanges();
    }

    private static void EnsureSection(
        SklepDbContext context,
        string key,
        string title,
        SyllabusSectionKind kind,
        int sortOrder)
    {
        if (context.SyllabusSectionDefinitions.Any(item => item.Key == key))
        {
            return;
        }

        context.SyllabusSectionDefinitions.Add(new SyllabusSectionDefinition
        {
            Key = key,
            Title = title,
            Kind = kind,
            SortOrder = sortOrder,
            IsSystem = true,
            IsEnabled = true
        });
    }

    private static void EnsureScaleBand(
        SklepDbContext context,
        decimal pointsFrom,
        decimal pointsTo,
        decimal gradeValue,
        string shortLabel,
        string ectsEquivalent,
        string nluEquivalent,
        int sortOrder)
    {
        if (context.GradingScaleBands.Any(item =>
            item.PointsFrom == pointsFrom &&
            item.PointsTo == pointsTo &&
            item.GradeValue == gradeValue))
        {
            return;
        }

        context.GradingScaleBands.Add(new GradingScaleBand
        {
            PointsFrom = pointsFrom,
            PointsTo = pointsTo,
            GradeValue = gradeValue,
            ShortLabel = shortLabel,
            EctsEquivalent = ectsEquivalent,
            NluEquivalent = nluEquivalent,
            SortOrder = sortOrder
        });
    }

    private static void EnsureRule(SklepDbContext context, string text, int sortOrder)
    {
        if (context.SyllabusDefaultRules.Any(item => item.Text == text))
        {
            return;
        }

        context.SyllabusDefaultRules.Add(new SyllabusDefaultRule
        {
            Text = text,
            SortOrder = sortOrder
        });
    }
}
