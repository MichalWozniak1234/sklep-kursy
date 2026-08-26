namespace Sklep.Models.DTO.Syllabus;

public class GradingScaleBandDto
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
