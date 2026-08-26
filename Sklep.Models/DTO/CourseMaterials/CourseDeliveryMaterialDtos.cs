namespace Sklep.Models.DTO.CourseMaterials;

public class CourseDeliveryMaterialLibraryDto
{
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public int MaterialsCount { get; set; }
    public IList<CourseDeliveryMaterialFolderDto> Folders { get; set; } = new List<CourseDeliveryMaterialFolderDto>();
    public IList<CourseDeliveryMaterialItemDto> Materials { get; set; } = new List<CourseDeliveryMaterialItemDto>();
}

public class CourseDeliveryMaterialFolderDto
{
    public int Id { get; set; }
    public int? ParentFolderId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

public class CourseDeliveryMaterialItemDto
{
    public int Id { get; set; }
    public int? FolderId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string AttachmentUrl { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsPublished { get; set; }
    public DateTime CreatedAt { get; set; }
}
