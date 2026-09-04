namespace Sklep.Data.Data.Sklep;

/// <summary>
/// Przelacznik ciezkiego seeda danych demonstracyjnych (<see cref="SeedData"/>).
/// Przy niepustej bazie <c>SeedData.Initialize</c> wchodzi w sciezke inkrementalna,
/// ktora laduje cala tabele StudentProfiles do pamieci i wykonuje zapytania
/// per grupa kursowa - na bazie wydajnosciowej (setki tysiecy profili, dziesiatki
/// tysiecy grup) start aplikacji nigdy by sie nie zakonczyl.
/// </summary>
public static class DemoSeedSettings
{
    public const string EnvironmentVariableName = "SEED_DEMO_DATA";

    /// <summary>
    /// Zwraca <c>false</c> tylko wtedy, gdy zmienna srodowiskowa <c>SEED_DEMO_DATA</c>
    /// jest ustawiona jawnie na <c>false</c>. Brak zmiennej oznacza wlaczony seed,
    /// zeby nie zmieniac dotychczasowego zachowania lokalnego i dockerowego.
    /// </summary>
    public static bool IsDemoSeedEnabled =>
        !string.Equals(
            Environment.GetEnvironmentVariable(EnvironmentVariableName),
            "false",
            StringComparison.OrdinalIgnoreCase);
}

/// <summary>
/// Przelacznik zadan w tle. Na bazie wydajnosciowej trzeba je wylaczyc, bo
/// <c>CourseMeetingsCompletionHostedService</c> co minute skanuje cala tabele
/// CourseMeetings i nadpisuje statusy, co jednoczesnie obciaza baze w trakcie
/// pomiarow i niszczy wygenerowany rozklad statusow.
/// </summary>
public static class BackgroundJobSettings
{
    public const string EnvironmentVariableName = "BACKGROUND_JOBS";

    public static bool AreBackgroundJobsEnabled =>
        !string.Equals(
            Environment.GetEnvironmentVariable(EnvironmentVariableName),
            "false",
            StringComparison.OrdinalIgnoreCase);
}
