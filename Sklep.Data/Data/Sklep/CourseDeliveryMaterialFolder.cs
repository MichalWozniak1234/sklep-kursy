using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseDeliveryMaterialFolder : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public int CourseDeliveryId { get; set; }
    public CourseDelivery? CourseDelivery { get; set; }
    public int? ParentFolderId { get; set; }
    public CourseDeliveryMaterialFolder? ParentFolder { get; set; }
    public string Name { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public ICollection<CourseDeliveryMaterialFolder> ChildFolders { get; set; } = new List<CourseDeliveryMaterialFolder>();
    public ICollection<CourseDeliveryMaterial> Materials { get; set; } = new List<CourseDeliveryMaterial>();
}
