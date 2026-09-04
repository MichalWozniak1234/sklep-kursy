namespace Sklep.Models.Paging;

/// <summary>
/// Parametry paginacji wspólne dla wszystkich list admina.
/// Klient podaje stronę i rozmiar, serwer tnie zapytanie w SQL (Skip/Take),
/// zamiast ściągać całą tabelę do pamięci.
/// </summary>
public class PagedQuery
{
    public const int DefaultPageSize = 40;
    public const int MaxPageSize = 100;

    public int Page { get; set; } = 1;

    public int PageSize { get; set; } = DefaultPageSize;

    public int Skip => (Page - 1) * PageSize;

    /// <summary>
    /// Strona liczona od 1, rozmiar ograniczony, żeby klient nie poprosił o milion wierszy.
    /// </summary>
    public void Normalize()
    {
        if (Page < 1)
        {
            Page = 1;
        }

        if (PageSize < 1)
        {
            PageSize = DefaultPageSize;
        }
        else if (PageSize > MaxPageSize)
        {
            PageSize = MaxPageSize;
        }
    }
}
