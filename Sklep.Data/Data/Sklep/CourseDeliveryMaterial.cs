using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseDeliveryMaterial : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public int CourseDeliveryId { get; set; }
    public CourseDelivery? CourseDelivery { get; set; }
    public int? FolderId { get; set; }
    public CourseDeliveryMaterialFolder? Folder { get; set; }
    public string Title { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string AttachmentUrl { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsPublished { get; set; }
}
