using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Slowniki. Zostaja male - to celowe, bo realizm rozkladu polega wlasnie na tym,
/// ze tabele referencyjne maja dziesiatki wierszy, a masa danych siedzi w tabelach
/// iloczynowych.
/// </summary>
internal static class DictionaryPhase
{
    private static readonly string[] CategoryNames =
    [
        "Informatyka", "Matematyka", "Ekonomia", "Zarzadzanie", "Prawo", "Psychologia",
        "Jezyki obce", "Fizyka", "Chemia", "Biologia", "Marketing", "Finanse",
        "Logistyka", "Grafika", "Multimedia", "Pedagogika", "Socjologia", "Historia",
        "Filozofia", "Medycyna", "Pielegniarstwo", "Farmacja", "Architektura", "Budownictwo",
        "Mechanika", "Elektronika", "Automatyka", "Telekomunikacja", "Geodezja", "Rolnictwo",
        "Lesnictwo", "Weterynaria", "Turystyka", "Sport", "Dietetyka", "Kosmetologia",
        "Bezpieczenstwo", "Administracja", "Politologia", "Dziennikarstwo", "Kulturoznawstwo",
        "Muzyka", "Teatr", "Film", "Fotografia", "Design", "Moda", "Gastronomia",
        "Hotelarstwo", "Handel"
    ];

    private static readonly string[] DeliveryFormNames =
    [
        "Wyklad", "Cwiczenia", "Laboratorium", "Projekt", "Seminarium"
    ];

    private static readonly string[] DeliveryModeNames =
    [
        "Stacjonarnie", "Online", "Hybrydowo", "Asynchronicznie", "Konsultacje"
    ];

    private static readonly string[] TitleNames =
    [
        "prof. dr hab.", "dr hab.", "dr", "mgr", "mgr inz.", "inz.", "lic.", "prof."
    ];

    private static readonly string[] WeekTypeNames = ["Kazdy tydzien", "Tydzien parzysty", "Tydzien nieparzysty"];

    private static readonly string[] LanguageNames = ["polski", "angielski", "niemiecki", "hiszpanski"];

    private static readonly string[] StudyTypeNames = ["I stopnia", "II stopnia", "Jednolite magisterskie"];

    public static void Run(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;
        var created = fake.Now.AddYears(-context.YearsBack);

        context.Writer.Write(TopUp(context, "Categories", profile.Categories, index =>
        {
            var entity = new Category
            {
                Id = index,
                Name = index <= CategoryNames.Length
                    ? CategoryNames[index - 1]
                    : $"{CategoryNames[(index - 1) % CategoryNames.Length]} {index}",
                Icon = "bi-tag",
                IsVisibleOnPortal = true
            };
            fake.Stamp(entity, created);
            return entity;
        }), "Categories");

        context.Writer.Write(TopUp(context, "CourseDeliveryForms", DeliveryFormNames.Length, index =>
        {
            var entity = new CourseDeliveryForm
            {
                Id = index,
                Name = DeliveryFormNames[index - 1],
                HourlyRate = 80m + index * 15m
            };
            fake.Stamp(entity, created);
            return entity;
        }), "CourseDeliveryForms");

        context.Writer.Write(TopUp(context, "DeliveryModes", DeliveryModeNames.Length, index =>
        {
            var entity = new DeliveryMode
            {
                Id = index,
                Name = DeliveryModeNames[index - 1]
            };
            fake.Stamp(entity, created);
            return entity;
        }), "DeliveryModes");

        context.Writer.Write(TopUp(context, "LecturerTitles", profile.LecturerTitles, index =>
        {
            var entity = new LecturerTitle
            {
                Id = index,
                Name = TitleNames[(index - 1) % TitleNames.Length]
            };
            fake.Stamp(entity, created);
            return entity;
        }), "LecturerTitles");

        // Duzo sal - przy milionach spotkan 20 sal dawaloby absurdalna liczbe kolizji rezerwacji.
        context.Writer.Write(TopUp(context, "Rooms", profile.Rooms, index =>
        {
            var isOnline = index % 10 == 0;
            var entity = new Room
            {
                Id = index,
                Name = isOnline ? $"Online {index}" : $"{(char)('A' + index % 8)}-{100 + index}",
                Capacity = isOnline ? 500 : 20 + index % 6 * 15,
                IsOnline = isOnline,
                IsComputerRoom = index % 5 == 0,
                AllowsConcurrentMeetings = isOnline,
                IsActive = true,
                SortOrder = index
            };
            fake.Stamp(entity, created);
            return entity;
        }), "Rooms");

        context.Writer.Write(TopUp(context, "ScheduleWeekTypes", profile.ScheduleWeekTypes, index =>
        {
            var entity = new ScheduleWeekType
            {
                Id = index,
                Name = WeekTypeNames[(index - 1) % WeekTypeNames.Length]
            };
            fake.Stamp(entity, created);
            return entity;
        }), "ScheduleWeekTypes");

        context.Writer.Write(TopUp(context, "ScheduleHolidays", profile.ScheduleHolidays, index =>
        {
            var entity = new ScheduleHoliday
            {
                Id = index,
                Date = DateOnly.FromDateTime(fake.Now.AddYears(-context.YearsBack).AddDays(index * 91)),
                Name = $"Dzien wolny {index}",
                IsActive = true
            };
            fake.Stamp(entity, created);
            return entity;
        }), "ScheduleHolidays");

        context.Writer.Write(TopUp(context, "Universities", profile.Universities, index =>
        {
            var entity = new University { Id = index, Name = $"Uczelnia Testowa {index}" };
            fake.Stamp(entity, created);
            return entity;
        }), "Universities");

        context.Writer.Write(TopUp(context, "FieldOfStudies", profile.FieldsOfStudy, index =>
        {
            var entity = new FieldOfStudy { Id = index, Name = $"Kierunek {index}" };
            fake.Stamp(entity, created);
            return entity;
        }), "FieldOfStudies");

        context.Writer.Write(TopUp(context, "Faculties", profile.Faculties, index =>
        {
            var entity = new Faculty { Id = index, Name = $"Wydzial {index}" };
            fake.Stamp(entity, created);
            return entity;
        }), "Faculties");

        context.Writer.Write(TopUp(context, "Specializations", profile.Specializations, index =>
        {
            var entity = new Specialization { Id = index, Name = $"Specjalnosc {index}" };
            fake.Stamp(entity, created);
            return entity;
        }), "Specializations");

        context.Writer.Write(TopUp(context, "StudyLanguages", profile.StudyLanguages, index =>
        {
            var entity = new StudyLanguage { Id = index, Name = LanguageNames[(index - 1) % LanguageNames.Length] };
            fake.Stamp(entity, created);
            return entity;
        }), "StudyLanguages");

        context.Writer.Write(TopUp(context, "StudyTypes", profile.StudyTypes, index =>
        {
            var entity = new StudyType { Id = index, Name = StudyTypeNames[(index - 1) % StudyTypeNames.Length] };
            fake.Stamp(entity, created);
            return entity;
        }), "StudyTypes");

        context.Writer.Write(TopUp(context, "Semesters", profile.Semesters, index =>
        {
            // Semestry ida od najstarszego do najnowszego, po dwa na rok akademicki.
            var yearOffset = (profile.Semesters - index) / 2;
            var isWinter = index % 2 == 1;
            var yearStart = fake.Now.Year - yearOffset - 1;
            var start = isWinter
                ? new DateTime(yearStart, 10, 1, 0, 0, 0, DateTimeKind.Utc)
                : new DateTime(yearStart + 1, 2, 20, 0, 0, 0, DateTimeKind.Utc);

            var entity = new Semester
            {
                Id = index,
                Name = $"{(isWinter ? "Zimowy" : "Letni")} {yearStart}/{yearStart + 1}",
                Type = isWinter ? SemesterType.Winter : SemesterType.Summer,
                AcademicYearStart = yearStart,
                AcademicYearEnd = yearStart + 1,
                StartDate = start,
                EndDate = start.AddMonths(4),
                EnrollmentStartAt = start.AddMonths(-2),
                EnrollmentEndAt = start.AddDays(21)
            };
            fake.Stamp(entity, created);
            return entity;
        }), "Semesters");

        context.Writer.Write(TopUp(context, "CourseImageLibraryItems", profile.CourseImageLibraryItems, index =>
        {
            var entity = new CourseImageLibraryItem
            {
                Id = index,
                FileName = $"perf-image-{index:D5}.webp",
                ImageUrl = $"/uploads/course-image-library/perf-image-{index:D5}.webp",
                CategoryId = (index - 1) % profile.Categories + 1,
                IsActive = true,
                IsAiGenerated = index % 3 == 0
            };
            fake.Stamp(entity, created);
            return entity;
        }), "CourseImageLibraryItems");
    }

    internal static IEnumerable<T> Sequence<T>(int count, Func<int, T> factory)
    {
        for (var index = 1; index <= count; index++)
        {
            yield return factory(index);
        }
    }

    /// <summary>
    /// Generuje tylko brakujace wiersze slownika, zaczynajac od pierwszego wolnego Id.
    /// Migracje wypelniaja czesc slownikow przez HasData, wiec wstawianie od Id = 1
    /// konczyloby sie naruszeniem klucza glownego. Klucze pozostaja ciagle od 1,
    /// dzieki czemu wyliczenia FK w stylu "id % liczba + 1" nadal trafiaja w istniejace
    /// wiersze - tabela ma po uzupelnieniu co najmniej tyle wierszy, ile zaklada profil.
    /// </summary>
    internal static IEnumerable<T> TopUp<T>(
        GeneratorContext context,
        string tableName,
        int target,
        Func<int, T> factory)
    {
        for (var index = context.ExistingRowCount(tableName) + 1; index <= target; index++)
        {
            yield return factory(index);
        }
    }
}
