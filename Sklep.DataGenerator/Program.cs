using System.Diagnostics;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.DataGenerator;
using Sklep.DataGenerator.Bulk;
using Sklep.DataGenerator.Phases;
using Sklep.DataGenerator.Support;

try
{
    return Run(GeneratorOptions.Parse(args));
}
catch (ArgumentException exception)
{
    Console.Error.WriteLine($"BLAD: {exception.Message}");
    Console.Error.WriteLine();
    GeneratorOptions.PrintUsage();
    return 2;
}
catch (Exception exception)
{
    Console.Error.WriteLine($"BLAD: {exception.Message}");

    if (exception.InnerException is not null)
    {
        Console.Error.WriteLine($"       {exception.InnerException.Message}");
    }

    return 1;
}

static int Run(GeneratorOptions options)
{
    if (!string.IsNullOrWhiteSpace(options.FillSemesterName))
    {
        return RunFillSemester(options);
    }

    if (!string.IsNullOrWhiteSpace(options.BusyStudentSemesterName))
    {
        return RunBusyStudent(options);
    }

    if (!string.IsNullOrWhiteSpace(options.EnrollStudentEmail))
    {
        return RunEnrollStudent(options);
    }

    var profile = options.Profile;
    var layout = new DataLayout(profile);
    var maintenance = new DatabaseMaintenance(options.ConnectionString);
    var totalStopwatch = Stopwatch.StartNew();

    PrintPlan(options, layout, maintenance.DatabaseName);

    var contextOptions = new DbContextOptionsBuilder<SklepDbContext>()
        .UseSqlServer(options.ConnectionString, sql =>
        {
            sql.MigrationsAssembly("Sklep.Data");
            sql.CommandTimeout(0);
        })
        .Options;

    using var dbContext = new SklepDbContext(contextOptions);

    if (!VerifyMigrations(dbContext))
    {
        return 3;
    }

    if (!VerifyEmpty(dbContext, options.Force))
    {
        return 4;
    }

    maintenance.PrepareForBulkLoad(options.PreGrowMegabytes);

    if (!options.SkipIndexTuning)
    {
        maintenance.DisableHeavyIndexes();
    }

    Console.WriteLine("== Slowniki aplikacyjne (przez istniejace seedery EF) ==");
    var seededIds = SeedApplicationDictionaries(dbContext);

    var context = new GeneratorContext
    {
        Profile = profile,
        Layout = layout,
        Fake = new Fake(options.Seed),
        Writer = new BulkWriter(options.ConnectionString, dbContext.Model, options.BatchSize),
        SyllabusSectionDefinitionIds = seededIds.SyllabusSectionDefinitionIds,
        RoleIdsByName = seededIds.RoleIdsByName,
        DepartmentIds = seededIds.DepartmentIds,
        JobPositionIds = seededIds.JobPositionIds,
        PortalFunctionIds = seededIds.PortalFunctionIds,
        // Jeden hash policzony raz i przypisany wszystkim kontom - 420 tysiecy wywolan
        // PBKDF2 to kilkanascie minut CPU bez zadnej wartosci dla testu bazy.
        SharedPasswordHash = new PasswordHasher<User>()
            .HashPassword(new User(), PeoplePhase.StudentPassword),
        ExistingRowCounts = maintenance.ReadRowCounts()
    };

    // Kolejnosc faz odpowiada grafowi kluczy obcych:
    //   ludzie przed katalogiem, bo kursy wskazuja na wykladowcow, a plany studiow
    //   na opiekunow z tabeli Workers;
    //   sprzedaz przed grupami, bo Enrollments wskazuje na OrderItems;
    //   czesne przed portalem, bo faktury czesnego wskazuja na StudentCharges.
    RunPhase("Slowniki", () => DictionaryPhase.Run(context));
    RunPhase("Ludzie", () => PeoplePhase.Run(context));
    RunPhase("Katalog", () => CatalogPhase.Run(context));
    RunPhase("Sprzedaz", () => CommercePhase.Run(context));
    RunPhase("Grupy i zapisy", () => GroupPhase.Run(context));
    RunPhase("Spotkania i obecnosci", () => MeetingPhase.Run(context));
    RunPhase("Oceny i zadania", () => GradePhase.Run(context));
    RunPhase("Czesne", () => BillingPhase.Run(context));
    RunPhase("Portal", () => PortalPhase.Run(context));
    RunPhase("Dzienniki", () => LogPhase.Run(context));

    if (!options.SkipIndexTuning)
    {
        maintenance.RebuildHeavyIndexes();
    }

    if (!options.SkipMaintenance)
    {
        maintenance.ReseedIdentityColumns();
        maintenance.UpdateStatistics();
    }

    if (options.Backup)
    {
        maintenance.Backup();
    }

    PrintSummary(maintenance, totalStopwatch.Elapsed);
    return 0;
}

static int RunFillSemester(GeneratorOptions options)
{
    var extraCourses = options.FillCourses ?? FillSemesterPhase.DefaultExtraCourses;
    if (extraCourses <= 0)
    {
        Console.Error.WriteLine("BLAD: --fill-courses musi byc liczba dodatnia.");
        return 2;
    }

    var maintenance = new DatabaseMaintenance(options.ConnectionString);
    var totalStopwatch = Stopwatch.StartNew();

    var contextOptions = new DbContextOptionsBuilder<SklepDbContext>()
        .UseSqlServer(options.ConnectionString, sql =>
        {
            sql.MigrationsAssembly("Sklep.Data");
            sql.CommandTimeout(0);
        })
        .Options;

    using var dbContext = new SklepDbContext(contextOptions);

    if (!VerifyMigrations(dbContext))
    {
        return 3;
    }

    var semesterName = options.FillSemesterName!.Trim();
    var semester = dbContext.Semesters.IgnoreQueryFilters()
        .AsNoTracking()
        .ToList()
        .FirstOrDefault(item =>
            string.Equals(item.Name, semesterName, StringComparison.OrdinalIgnoreCase));

    if (semester is null)
    {
        var available = string.Join(", ", dbContext.Semesters.IgnoreQueryFilters()
            .OrderBy(item => item.AcademicYearStart)
            .ThenBy(item => item.Type)
            .Select(item => item.Name));
        Console.Error.WriteLine(
            $"""
             BLAD: nie znaleziono semestru '{semesterName}'.
                   Dostepne: {available}
             """);
        return 5;
    }

    var teachingWeeks = FillSemesterPhase.TeachingWeeksInSemester(semester);

    Console.WriteLine($"""
        =====================================================================
         Wypelnianie semestru (podmiana kursow {FillSemesterPhase.CourseCodePrefix(semester.Id)}*)
        =====================================================================
         Baza              : {maintenance.DatabaseName}
         Semestr           : {semester.Name} (id {semester.Id})
         Nowe kursy        : {extraCourses:N0}
         Spotkania         : {FillSemesterPhase.PlannedMeetings(extraCourses, teachingWeeks):N0}
                             ({FillSemesterPhase.DeliveriesPerCourse} formy x {teachingWeeks} tygodni)
        =====================================================================
        """);

    var writer = new BulkWriter(options.ConnectionString, dbContext.Model, options.BatchSize);
    var fake = new Fake(options.Seed);

    if (!options.SkipIndexTuning)
    {
        maintenance.DisableCourseMeetingIndexes();
    }

    try
    {
        FillSemesterPhase.Run(dbContext, writer, fake, semester, extraCourses, maintenance);
    }
    finally
    {
        if (!options.SkipIndexTuning)
        {
            maintenance.RebuildCourseMeetingIndexes();
        }
    }

    if (!options.SkipMaintenance)
    {
        maintenance.ReseedIdentityColumns();
        maintenance.UpdateStatistics();
    }

    BusyStudentPhase.Run(dbContext, writer, fake, semester);

    PrintSummary(maintenance, totalStopwatch.Elapsed);
    return 0;
}

static int RunBusyStudent(GeneratorOptions options)
{
    var maintenance = new DatabaseMaintenance(options.ConnectionString);
    var totalStopwatch = Stopwatch.StartNew();
    var contextOptions = new DbContextOptionsBuilder<SklepDbContext>()
        .UseSqlServer(options.ConnectionString, sql =>
        {
            sql.MigrationsAssembly("Sklep.Data");
            sql.CommandTimeout(0);
        })
        .Options;

    using var dbContext = new SklepDbContext(contextOptions);

    if (!VerifyMigrations(dbContext))
    {
        return 3;
    }

    var semesterName = options.BusyStudentSemesterName!.Trim();
    var semester = dbContext.Semesters.IgnoreQueryFilters()
        .AsNoTracking()
        .ToList()
        .FirstOrDefault(item =>
            string.Equals(item.Name, semesterName, StringComparison.OrdinalIgnoreCase));

    if (semester is null)
    {
        var available = string.Join(", ", dbContext.Semesters.IgnoreQueryFilters()
            .OrderBy(item => item.AcademicYearStart)
            .ThenBy(item => item.Type)
            .Select(item => item.Name));
        Console.Error.WriteLine(
            $"""
             BLAD: nie znaleziono semestru '{semesterName}'.
                   Dostepne: {available}
             """);
        return 5;
    }

    Console.WriteLine($"""
        =====================================================================
         Student Harmonogramu ({BusyStudentPhase.StudentNumber})
        =====================================================================
         Baza    : {maintenance.DatabaseName}
         Semestr : {semester.Name} (id {semester.Id})
         Kursy   : {BusyStudentPhase.CourseCount} z fillu {FillSemesterPhase.CourseCodePrefix(semester.Id)}*
        =====================================================================
        """);

    var writer = new BulkWriter(options.ConnectionString, dbContext.Model, options.BatchSize);
    var fake = new Fake(options.Seed);
    BusyStudentPhase.Run(dbContext, writer, fake, semester);
    PrintSummary(maintenance, totalStopwatch.Elapsed);
    return 0;
}

static int RunEnrollStudent(GeneratorOptions options)
{
    if (string.IsNullOrWhiteSpace(options.EnrollSemesterName))
    {
        throw new ArgumentException("--enroll-student wymaga --enroll-semester \"<nazwa>\".");
    }

    var maintenance = new DatabaseMaintenance(options.ConnectionString);
    var totalStopwatch = Stopwatch.StartNew();
    var contextOptions = new DbContextOptionsBuilder<SklepDbContext>()
        .UseSqlServer(options.ConnectionString, sql =>
        {
            sql.MigrationsAssembly("Sklep.Data");
            sql.CommandTimeout(0);
        })
        .Options;

    using var dbContext = new SklepDbContext(contextOptions);

    if (!VerifyMigrations(dbContext))
    {
        return 3;
    }

    var semesterName = options.EnrollSemesterName.Trim();
    var semester = dbContext.Semesters.IgnoreQueryFilters()
        .AsNoTracking()
        .ToList()
        .FirstOrDefault(item =>
            string.Equals(item.Name, semesterName, StringComparison.OrdinalIgnoreCase));

    if (semester is null)
    {
        var available = string.Join(", ", dbContext.Semesters.IgnoreQueryFilters()
            .OrderBy(item => item.AcademicYearStart)
            .ThenBy(item => item.Type)
            .Select(item => item.Name));
        Console.Error.WriteLine(
            $"""
             BLAD: nie znaleziono semestru '{semesterName}'.
                   Dostepne: {available}
             """);
        return 5;
    }

    Console.WriteLine($"""
        =====================================================================
         Zapis studenta na kursy semestru
        =====================================================================
         Baza     : {maintenance.DatabaseName}
         Student  : {options.EnrollStudentEmail}
         Semestr  : {semester.Name} (id {semester.Id})
         Kursy    : {options.EnrollCourses}
        =====================================================================
        """);

    var writer = new BulkWriter(options.ConnectionString, dbContext.Model, options.BatchSize);
    var fake = new Fake(options.Seed);
    BusyStudentPhase.EnrollExistingStudent(
        dbContext,
        writer,
        fake,
        semester,
        options.EnrollStudentEmail!,
        options.EnrollCourses);
    PrintSummary(maintenance, totalStopwatch.Elapsed);
    return 0;
}

static void PrintPlan(GeneratorOptions options, DataLayout layout, string databaseName)
{
    var profile = options.Profile;

    Console.WriteLine($"""
        =====================================================================
         Generator danych wydajnosciowych
        =====================================================================
         Baza              : {databaseName}
         Profil            : {profile.Name}
         Ziarno            : {options.Seed}
         Paczka SqlBulkCopy: {options.BatchSize:N0}

         Planowane kluczowe liczebnosci:
           Uzytkownicy            {profile.TotalUsers,15:N0}
           StudentProfiles        {profile.Students,15:N0}
           Kursy                  {profile.Courses,15:N0}
           Realizacje kursow      {layout.TotalDeliveries,15:N0}
           Grupy kursowe          {profile.CourseGroups,15:N0}
           Czlonkowie grup        {profile.CourseGroupMembers,15:N0}
           Zapisy                 {profile.Enrollments,15:N0}
           Spotkania              {layout.TotalMeetings,15:N0}
           Obecnosci              {layout.TotalAttendances,15:N0}
           Naliczenia czesnego    {profile.StudentCharges,15:N0}
           Powiadomienia          {profile.PortalNotifications,15:N0}
           AuditLogs              {profile.AuditLogs,15:N0}
        =====================================================================
        """);
}

static bool VerifyMigrations(SklepDbContext dbContext)
{
    Console.WriteLine("== Weryfikacja migracji ==");

    var applied = dbContext.Database.GetAppliedMigrations().ToList();
    var pending = dbContext.Database.GetPendingMigrations().ToList();

    if (applied.Count == 0)
    {
        Console.Error.WriteLine(
            """
            BLAD: baza nie ma zastosowanej ani jednej migracji.
                  Generator swiadomie nie stosuje migracji sam - uruchom najpierw:
                  dotnet ef database update --project Sklep.Data --startup-project Sklep.Intranet
            """);
        return false;
    }

    if (pending.Count > 0)
    {
        Console.Error.WriteLine(
            $"""
             BLAD: brakuje {pending.Count} migracji (pierwsza: {pending[0]}).
                   Uruchom: dotnet ef database update --project Sklep.Data --startup-project Sklep.Intranet
             """);
        return false;
    }

    Console.WriteLine($"   zastosowanych migracji: {applied.Count}, najnowsza: {applied[^1]}");
    return true;
}

static bool VerifyEmpty(SklepDbContext dbContext, bool force)
{
    var courses = dbContext.Courses.IgnoreQueryFilters().Count();
    var users = dbContext.Users.IgnoreQueryFilters().Count();

    if (courses == 0 && users == 0)
    {
        return true;
    }

    if (force)
    {
        Console.WriteLine(
            $"   UWAGA: baza nie jest pusta (kursy: {courses:N0}, uzytkownicy: {users:N0}), " +
            "kontynuuje z powodu --force. Spodziewaj sie konfliktow kluczy.");
        return true;
    }

    Console.Error.WriteLine(
        $"""
         BLAD: baza nie jest pusta (kursy: {courses:N0}, uzytkownicy: {users:N0}).
               Generator przydziela klucze glowne od 1, wiec wymaga pustej bazy.
               Usun i odtworz baze albo uruchom z --force, jesli wiesz co robisz.
         """);
    return false;
}

static SeededDictionaryIds SeedApplicationDictionaries(SklepDbContext dbContext)
{
    // Slowniki, ktore aplikacja i tak zaseeduje przy starcie, tworzymy jej wlasnym
    // kodem - dzieki temu klucze naturalne (Key sekcji sylabusa, Code dzialu) sa
    // identyczne i seedery aplikacji nie zaczna dopisywac duplikatow.
    SystemParameterSeedData.Initialize(dbContext);
    ScheduleStandardBlockSeedData.Initialize(dbContext);
    SyllabusTemplateSeedData.Initialize(dbContext);
    WorkerDictionarySeedData.Initialize(dbContext);
    PortalFunctionSeedData.Initialize(dbContext);

    EnsureRoles(dbContext);

    var ids = new SeededDictionaryIds
    {
        SyllabusSectionDefinitionIds = dbContext.SyllabusSectionDefinitions
            .OrderBy(definition => definition.SortOrder)
            .Select(definition => definition.Id)
            .ToList(),
        DepartmentIds = dbContext.Departments.OrderBy(item => item.Id).Select(item => item.Id).ToList(),
        JobPositionIds = dbContext.JobPositions.OrderBy(item => item.Id).Select(item => item.Id).ToList(),
        PortalFunctionIds = dbContext.PortalFunctions.OrderBy(item => item.Id).Select(item => item.Id).ToList(),
        RoleIdsByName = dbContext.Roles.ToDictionary(role => role.Name!, role => role.Id)
    };

    Console.WriteLine(
        $"   sekcje sylabusa: {ids.SyllabusSectionDefinitionIds.Count}, " +
        $"dzialy: {ids.DepartmentIds.Count}, stanowiska: {ids.JobPositionIds.Count}, " +
        $"funkcje portalu: {ids.PortalFunctionIds.Count}, role: {ids.RoleIdsByName.Count}");

    if (ids.SyllabusSectionDefinitionIds.Count == 0)
    {
        throw new InvalidOperationException("Brak definicji sekcji sylabusa - nie mozna wygenerowac sylabusow.");
    }

    return ids;
}

static void EnsureRoles(SklepDbContext dbContext)
{
    string[] roleNames =
    [
        RoleNames.Admin,
        RoleNames.Employee,
        RoleNames.BackofficeOperator,
        RoleNames.Kadry,
        RoleNames.Customer,
        RoleNames.Student
    ];

    var existing = dbContext.Roles
        .Select(role => role.NormalizedName!)
        .ToList()
        .ToHashSet(StringComparer.OrdinalIgnoreCase);

    foreach (var name in roleNames)
    {
        if (existing.Contains(name.ToUpperInvariant()))
        {
            continue;
        }

        dbContext.Roles.Add(new Role
        {
            Id = $"perf-role-{name.ToLowerInvariant()}",
            Name = name,
            NormalizedName = name.ToUpperInvariant(),
            ConcurrencyStamp = $"perf-role-stamp-{name.ToLowerInvariant()}"
        });
    }

    dbContext.SaveChanges();
}

static void RunPhase(string name, Action action)
{
    Console.WriteLine();
    Console.WriteLine($"== Faza: {name} ==");

    var stopwatch = Stopwatch.StartNew();
    action();
    stopwatch.Stop();

    Console.WriteLine($"   faza '{name}' zakonczona w {stopwatch.Elapsed.TotalMinutes:N1} min");
}

static void PrintSummary(DatabaseMaintenance maintenance, TimeSpan elapsed)
{
    Console.WriteLine();
    Console.WriteLine("=====================================================================");
    Console.WriteLine(" Podsumowanie");
    Console.WriteLine("=====================================================================");

    var rowCounts = maintenance.ReadRowCounts();
    var total = rowCounts.Values.Sum();

    foreach (var entry in rowCounts.OrderByDescending(entry => entry.Value).Take(30))
    {
        Console.WriteLine($"   {entry.Key,-40} {entry.Value,15:N0}");
    }

    Console.WriteLine("   ---");
    Console.WriteLine($"   {"RAZEM",-40} {total,15:N0}");
    Console.WriteLine($"   Rozmiar plikow danych: {maintenance.ReadDataSizeMegabytes():N0} MB");
    Console.WriteLine($"   Czas calkowity: {elapsed.TotalMinutes:N1} min");
}

internal sealed class SeededDictionaryIds
{
    public required IReadOnlyList<int> SyllabusSectionDefinitionIds { get; init; }

    public required IReadOnlyList<int> DepartmentIds { get; init; }

    public required IReadOnlyList<int> JobPositionIds { get; init; }

    public required IReadOnlyList<int> PortalFunctionIds { get; init; }

    public required IReadOnlyDictionary<string, string> RoleIdsByName { get; init; }
}
