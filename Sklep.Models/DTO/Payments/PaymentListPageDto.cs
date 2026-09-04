namespace Sklep.Models.DTO.Payments;

/// <summary>
/// Strona listy wpłat plus suma statusu „Opłacona” po tych samych filtrach.
/// PagedResult jest zapieczętowany, więc suma idzie obok, a nie w środku koperty.
/// </summary>
public sealed class PaymentListPageDto
{
    public IReadOnlyList<PaymentListItemDto> Items { get; init; } = [];

    public int Page { get; init; }

    public int PageSize { get; init; }

    public int TotalCount { get; init; }

    public int TotalPages =>
        PageSize <= 0 ? 0 : (int)Math.Ceiling(TotalCount / (double)PageSize);

    public decimal SucceededAmount { get; init; }

    public static PaymentListPageDto Create(
        IReadOnlyList<PaymentListItemDto> items,
        int page,
        int pageSize,
        int totalCount,
        decimal succeededAmount)
    {
        return new PaymentListPageDto
        {
            Items = items,
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount,
            SucceededAmount = succeededAmount
        };
    }
}
