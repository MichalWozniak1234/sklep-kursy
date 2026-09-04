namespace Sklep.Models.DTO.Schedule;

/// <summary>
/// Wynik zapytania o spotkania z limitem wierszy (siatka nie maluje setek tysięcy komórek).
/// </summary>
public class ScheduleMeetingsQueryResult
{
    public IList<ScheduleMeetingDto> Meetings { get; set; } = new List<ScheduleMeetingDto>();

    public bool Truncated { get; set; }

    /// <summary>
    /// Liczba dopasowań w próbce: przy obcięciu jest to limit + 1 (czyli „co najmniej”).
    /// </summary>
    public int TotalCount { get; set; }
}
