using System.Text;
using Sklep.Data.Data.Abstrakcja;

namespace Sklep.DataGenerator.Support;

/// <summary>
/// Zrodlo pseudolosowych, ale powtarzalnych danych o realistycznym rozkladzie.
/// Rownomierne dane sprawiaja, ze optymalizator SQL Servera wypada znacznie lepiej
/// niz na produkcji, dlatego celowo wprowadzamy skos: daty zageszczone w ostatnich
/// latach, zroznicowane dlugosci tekstow i nierowny rozklad statusow.
/// </summary>
internal sealed class Fake
{
    private static readonly string[] FirstNamesFemale =
    [
        "Anna", "Maria", "Katarzyna", "Malgorzata", "Agnieszka", "Barbara", "Ewa", "Krystyna",
        "Magdalena", "Elzbieta", "Joanna", "Aleksandra", "Zofia", "Monika", "Teresa", "Danuta",
        "Natalia", "Julia", "Karolina", "Marta", "Beata", "Dorota", "Iwona", "Justyna"
    ];

    private static readonly string[] FirstNamesMale =
    [
        "Jan", "Andrzej", "Piotr", "Krzysztof", "Stanislaw", "Tomasz", "Pawel", "Marcin",
        "Michal", "Marek", "Grzegorz", "Jerzy", "Tadeusz", "Adam", "Lukasz", "Zbigniew",
        "Ryszard", "Dariusz", "Henryk", "Mariusz", "Kamil", "Wojciech", "Robert", "Rafal"
    ];

    private static readonly string[] LastNames =
    [
        "Nowak", "Kowalski", "Wisniewski", "Wojcik", "Kowalczyk", "Kaminski", "Lewandowski",
        "Zielinski", "Szymanski", "Wozniak", "Dabrowski", "Kozlowski", "Jankowski", "Mazur",
        "Kwiatkowski", "Krawczyk", "Piotrowski", "Grabowski", "Nowakowski", "Pawlowski",
        "Michalski", "Nowicki", "Adamczyk", "Dudek", "Zajac", "Wieczorek", "Jablonski",
        "Krol", "Majewski", "Olszewski", "Jaworski", "Wrobel", "Malinowski", "Pawlak"
    ];

    private static readonly string[] Cities =
    [
        "Warszawa", "Krakow", "Lodz", "Wroclaw", "Poznan", "Gdansk", "Szczecin", "Bydgoszcz",
        "Lublin", "Bialystok", "Katowice", "Gdynia", "Czestochowa", "Radom", "Torun", "Kielce",
        "Rzeszow", "Olsztyn", "Zielona Gora", "Opole"
    ];

    private static readonly string[] Streets =
    [
        "Mickiewicza", "Sienkiewicza", "Slowackiego", "Kosciuszki", "Pilsudskiego", "Ogrodowa",
        "Polna", "Lesna", "Kwiatowa", "Szkolna", "Dworcowa", "Sloneczna", "Krotka", "Dluga",
        "Akademicka", "Uniwersytecka", "Techniczna", "Przemyslowa"
    ];

    private static readonly string[] SubjectAreas =
    [
        "Programowanie", "Bazy danych", "Sieci komputerowe", "Analiza matematyczna",
        "Algebra liniowa", "Statystyka", "Ekonometria", "Rachunkowosc", "Marketing",
        "Zarzadzanie projektami", "Prawo gospodarcze", "Psychologia spoleczna",
        "Jezyk angielski", "Fizyka", "Chemia organiczna", "Biologia molekularna",
        "Grafika komputerowa", "Sztuczna inteligencja", "Bezpieczenstwo systemow",
        "Inzynieria oprogramowania", "Systemy operacyjne", "Architektura komputerow",
        "Metody numeryczne", "Teoria grafow", "Logika matematyczna", "Mikroekonomia"
    ];

    private static readonly string[] SubjectQualifiers =
    [
        "podstawy", "poziom zaawansowany", "warsztaty", "laboratorium", "seminarium",
        "projekt zespolowy", "konwersatorium", "wyklad monograficzny", "kurs praktyczny",
        "modul uzupelniajacy"
    ];

    private static readonly string[] Lorem =
    [
        "zajecia", "material", "student", "wyklad", "cwiczenia", "projekt", "ocena", "zaliczenie",
        "grupa", "semestr", "harmonogram", "prowadzacy", "sala", "termin", "obecnosc", "punkty",
        "zadanie", "kolokwium", "egzamin", "literatura", "zakres", "efekt", "kompetencja",
        "wiedza", "umiejetnosc", "praktyka", "analiza", "synteza", "metoda", "narzedzie"
    ];

    private readonly Random _random;

    public Fake(int seed)
    {
        _random = new Random(seed);
        Now = new DateTime(2026, 8, 26, 12, 0, 0, DateTimeKind.Utc);
    }

    public DateTime Now { get; }

    public Random Random => _random;

    public int Next(int maxExclusive) => _random.Next(maxExclusive);

    public int Next(int minInclusive, int maxExclusive) => _random.Next(minInclusive, maxExclusive);

    public double NextDouble() => _random.NextDouble();

    public bool Chance(double probability) => _random.NextDouble() < probability;

    public T Pick<T>(IReadOnlyList<T> items) => items[_random.Next(items.Count)];

    /// <summary>
    /// Data z przeszlosci zageszczona blizej dzisiaj (kwadrat rozkladu jednostajnego).
    /// Rownomierne rozlozenie po 10 latach sprawiloby, ze filtry "ostatnie 30 dni"
    /// trafialyby w znikomy odsetek wierszy i testy byly bezwartosciowe.
    /// </summary>
    public DateTime PastDate(int yearsBack)
    {
        var factor = _random.NextDouble() * _random.NextDouble();
        var days = factor * 365.25 * yearsBack;
        return Now.AddDays(-days).AddMinutes(-_random.Next(0, 1440));
    }

    public DateTime SpreadDate(int yearsBack)
    {
        var days = _random.NextDouble() * 365.25 * yearsBack;
        return Now.AddDays(-days);
    }

    public string FirstName(bool female) => female ? Pick(FirstNamesFemale) : Pick(FirstNamesMale);

    public string LastName(bool female)
    {
        var name = Pick(LastNames);

        if (!female)
        {
            return name;
        }

        return name.EndsWith("ski", StringComparison.Ordinal) ? name[..^1] + "a"
            : name.EndsWith("cki", StringComparison.Ordinal) ? name[..^1] + "a"
            : name;
    }

    public string City() => Pick(Cities);

    public string Street() => Pick(Streets);

    public string PostalCode() => $"{_random.Next(10, 100):D2}-{_random.Next(0, 1000):D3}";

    public string Phone() => $"+48{_random.Next(500_000_000, 900_000_000)}";

    public string Pesel() =>
        $"{_random.Next(50, 100):D2}{_random.Next(1, 13):D2}{_random.Next(1, 29):D2}{_random.Next(0, 100000):D5}";

    public string Nip() => _random.Next(100_000_000, 999_999_999).ToString() + _random.Next(0, 10);

    public string SubjectTitle() => $"{Pick(SubjectAreas)} - {Pick(SubjectQualifiers)}";

    /// <summary>
    /// Tekst o losowej dlugosci. Stale, krotkie napisy zanizalyby rozmiar strony danych
    /// i liczbe odczytow I/O, wiec dlugosc jest istotna dla wiarygodnosci pomiaru.
    /// </summary>
    public string Text(int minWords, int maxWords)
    {
        var words = _random.Next(minWords, maxWords + 1);

        if (words <= 0)
        {
            return string.Empty;
        }

        var builder = new StringBuilder(words * 9);

        for (var i = 0; i < words; i++)
        {
            if (i > 0)
            {
                builder.Append(' ');
            }

            builder.Append(Lorem[_random.Next(Lorem.Length)]);
        }

        return builder.ToString();
    }

    /// <summary>
    /// Wypelnia pola audytu. Generator omija SaveChanges (i tym samym automatyczne
    /// ustawianie audytu oraz zapisy do AuditLogs), wiec musi zrobic to sam.
    /// </summary>
    public void Stamp(IAuditableEntity entity, DateTime createdAt, bool isDeleted = false)
    {
        entity.CreateDatetimeAt = createdAt;
        entity.CreatedByUserId = null;
        entity.IsDeleted = isDeleted;

        if (isDeleted)
        {
            entity.DeleteDatetimeAt = createdAt.AddDays(_random.Next(1, 400));
            entity.DeletedByUserId = null;
        }

        if (Chance(0.15))
        {
            entity.EditDatetimeAt = createdAt.AddDays(_random.Next(1, 200));
        }
    }
}
