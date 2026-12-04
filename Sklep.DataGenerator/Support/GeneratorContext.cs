using Sklep.DataGenerator.Bulk;

namespace Sklep.DataGenerator.Support;

internal sealed class GeneratorContext
{
    public required VolumeProfile Profile { get; init; }

    public required DataLayout Layout { get; init; }

    public required Fake Fake { get; init; }

    public required BulkWriter Writer { get; init; }

    /// <summary>
    /// Identyfikatory definicji sekcji sylabusa odczytane z bazy po uruchomieniu
    /// oryginalnego seedera szablonow - nie duplikujemy tu wiedzy o kluczach sekcji.
    /// </summary>
    public required IReadOnlyList<int> SyllabusSectionDefinitionIds { get; init; }

    public required IReadOnlyDictionary<string, string> RoleIdsByName { get; init; }

    public required IReadOnlyList<int> DepartmentIds { get; init; }

    public required IReadOnlyList<int> JobPositionIds { get; init; }

    public required IReadOnlyList<int> PortalFunctionIds { get; init; }

    /// <summary>Wspolny hash hasla dla wszystkich kont testowych.</summary>
    public required string SharedPasswordHash { get; init; }

    /// <summary>
    /// Liczba wierszy w kazdej tabeli przed startem faz. Czesc slownikow (DeliveryModes,
    /// LecturerTitles, Rooms, ScheduleWeekTypes, TimeGrids) jest wypelniana przez same
    /// migracje przez HasData, wiec generator musi je uzupelniac, a nie wstawiac od nowa.
    /// </summary>
    public required IReadOnlyDictionary<string, long> ExistingRowCounts { get; init; }

    public int ExistingRowCount(string tableName) =>
        ExistingRowCounts.TryGetValue(tableName, out var rows) ? (int)rows : 0;

    public int YearsBack => 10;
}
