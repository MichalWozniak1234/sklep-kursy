namespace Sklep.DataGenerator;

internal sealed class GeneratorOptions
{
    public VolumeProfile Profile { get; private set; } = VolumeProfile.Smoke;

    public string ConnectionString { get; private set; } = string.Empty;

    public int Seed { get; private set; } = 20260826;

    public int BatchSize { get; private set; } = 50_000;

    /// <summary>Docelowy rozmiar pliku danych w MB (wstepne powiekszenie przed ladowaniem).</summary>
    public int PreGrowMegabytes { get; private set; }

    public bool Force { get; private set; }

    public bool SkipIndexTuning { get; private set; }

    public bool SkipMaintenance { get; private set; }

    public bool Backup { get; private set; }

    /// <summary>
    /// Gdy ustawione, generator nie buduje calej bazy - doklada kursy i spotkania
    /// do wskazanego, juz istniejacego semestru.
    /// </summary>
    public string? FillSemesterName { get; private set; }

    /// <summary>Nadpisuje domyslna liczbe kursow przy --fill-semester.</summary>
    public int? FillCourses { get; private set; }

    /// <summary>
    /// Zapisuje studenta HARM-0001 na 20 kursach fillu wskazanego semestru
    /// (bez ponownego generowania spotkan).
    /// </summary>
    public string? BusyStudentSemesterName { get; private set; }

    /// <summary>
    /// E-mail istniejacego studenta do zapisu na kursy (--enroll-student + --enroll-semester).
    /// </summary>
    public string? EnrollStudentEmail { get; private set; }

    public string? EnrollSemesterName { get; private set; }

    public int EnrollCourses { get; private set; } = 15;

    public static GeneratorOptions Parse(string[] args)
    {
        var options = new GeneratorOptions();
        var scale = "smoke";

        for (var i = 0; i < args.Length; i++)
        {
            var argument = args[i];

            switch (argument)
            {
                case "--scale":
                    scale = RequireValue(args, ref i, argument);
                    break;

                case "--seed":
                    options.Seed = int.Parse(RequireValue(args, ref i, argument));
                    break;

                case "--connection":
                    options.ConnectionString = RequireValue(args, ref i, argument);
                    break;

                case "--batch-size":
                    options.BatchSize = int.Parse(RequireValue(args, ref i, argument));
                    break;

                case "--pre-grow-mb":
                    options.PreGrowMegabytes = int.Parse(RequireValue(args, ref i, argument));
                    break;

                case "--force":
                    options.Force = true;
                    break;

                case "--skip-index-tuning":
                    options.SkipIndexTuning = true;
                    break;

                case "--skip-maintenance":
                    options.SkipMaintenance = true;
                    break;

                case "--backup":
                    options.Backup = true;
                    break;

                case "--fill-semester":
                    options.FillSemesterName = RequireValue(args, ref i, argument);
                    break;

                case "--fill-courses":
                    options.FillCourses = int.Parse(RequireValue(args, ref i, argument));
                    break;

                case "--busy-student":
                    options.BusyStudentSemesterName = RequireValue(args, ref i, argument);
                    break;

                case "--enroll-student":
                    options.EnrollStudentEmail = RequireValue(args, ref i, argument);
                    break;

                case "--enroll-semester":
                    options.EnrollSemesterName = RequireValue(args, ref i, argument);
                    break;

                case "--enroll-courses":
                    options.EnrollCourses = int.Parse(RequireValue(args, ref i, argument));
                    break;

                case "--help" or "-h":
                    PrintUsage();
                    Environment.Exit(0);
                    break;

                default:
                    throw new ArgumentException($"Nieznany argument: {argument}. Uzyj --help.");
            }
        }

        options.Profile = VolumeProfile.Parse(scale);

        if (string.IsNullOrWhiteSpace(options.ConnectionString))
        {
            options.ConnectionString =
                Environment.GetEnvironmentVariable("ConnectionStrings__SklepDBContext")
                ?? Environment.GetEnvironmentVariable("PERF_CONNECTION_STRING")
                ?? throw new InvalidOperationException(
                    "Brak connection stringa. Podaj --connection albo ustaw zmienna " +
                    "ConnectionStrings__SklepDBContext.");
        }

        if (options.PreGrowMegabytes == 0)
        {
            // Autogrowth co 64 MB przy 35 mln wierszy jest jednym z najwiekszych hamulcow,
            // dlatego domyslnie powiekszamy plik z gora zaleznie od skali.
            options.PreGrowMegabytes = options.Profile.Name switch
            {
                "smoke" => 512,
                "medium" => 8_192,
                "large" => 71_680,
                _ => 204_800
            };
        }

        return options;
    }

    private static string RequireValue(string[] args, ref int index, string argument)
    {
        if (index + 1 >= args.Length)
        {
            throw new ArgumentException($"Argument {argument} wymaga wartosci.");
        }

        return args[++index];
    }

    public static void PrintUsage()
    {
        Console.WriteLine(
            """
            Generator danych wydajnosciowych dla SklepDbPerf.

            Uzycie:
              dotnet run --project Sklep.DataGenerator -- [opcje]

            Opcje:
              --scale <smoke|medium|large|xl>  Profil liczebnosci (domyslnie smoke).
              --seed <liczba>                  Ziarno losowosci (powtarzalnosc zestawu).
              --connection "<conn>"            Connection string; domyslnie ze zmiennej
                                               ConnectionStrings__SklepDBContext.
              --batch-size <liczba>            Rozmiar paczki SqlBulkCopy (domyslnie 50000).
              --pre-grow-mb <liczba>           Docelowy rozmiar pliku danych w MB.
              --force                          Pozwala pisac do niepustej bazy.
              --skip-index-tuning              Nie wylaczaj i nie odbudowuj indeksow.
              --skip-maintenance               Pomin statystyki i reseed identity.
              --backup                         Zrob kopie zapasowa po zaladowaniu.
              --fill-semester "<nazwa>"        Wypelnij semestr kursami i spotkaniami
                                               (np. "Zimowy 2026/2027"). Poprzedni fill
                                               z prefiksem K-S{{id}}- jest usuwany.
              --fill-courses <liczba>          Liczba nowych kursow (domyslnie 12000).
                                               Daje 2 formy x 15 tygodni spotkan.
              --busy-student "<nazwa>"         Student HARM-0001 na 20 kursach fillu
                                               (Harmonogram - pelny tydzien).
              --enroll-student "<email>"       Zapisz istniejacego studenta na kursy
                                               (wymaga --enroll-semester).
              --enroll-semester "<nazwa>"      Semestr dla --enroll-student.
              --enroll-courses <liczba>        Liczba kursow (domyslnie 15).

            Zalecana kolejnosc pierwszego uruchomienia:
              1) --scale smoke   (weryfikacja poprawnosci w kilkadziesiat sekund)
              2) --scale large   (pelny zestaw)

            Wypelnienie semestru w istniejacej bazie Perf:
              dotnet run --project Sklep.DataGenerator -- --fill-semester "Zimowy 2026/2027"

            Student z pelnym Harmonogramem (bez ponownego fillu):
              dotnet run --project Sklep.DataGenerator -- --busy-student "Zimowy 2026/2027"

            Zapis istniejacego studenta (np. perfstudent0000001):
              dotnet run --project Sklep.DataGenerator -- --enroll-student "perfstudent0000001@perf.local" --enroll-semester "Letni 2025/2026" --enroll-courses 15
            """);
    }
}
