namespace Sklep.Models.DTO.CourseImages;

public class CourseImageLibraryItemDto
{
    public int Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public bool IsAiGenerated { get; set; }
}
