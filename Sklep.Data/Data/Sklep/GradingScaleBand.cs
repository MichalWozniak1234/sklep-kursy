using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class GradingScaleBand : Rekord
{
    public int Id { get; set; }
    public decimal PointsFrom { get; set; }
    public decimal PointsTo { get; set; }
    public decimal GradeValue { get; set; }
    public string ShortLabel { get; set; } = string.Empty;
    public string EctsEquivalent { get; set; } = string.Empty;
    public string NluEquivalent { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
