using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class CourseGradeComponent : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public int CourseDeliveryId { get; set; }
    public CourseDelivery? CourseDelivery { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal MaxPoints { get; set; }
    public int SortOrder { get; set; }
    public GradeComponentType ComponentType { get; set; } = GradeComponentType.Assignment;
    public int? CourseTaskId { get; set; }
    public CourseTask? CourseTask { get; set; }
    public ICollection<CourseGradeEntry> Entries { get; set; } = new List<CourseGradeEntry>();
}
