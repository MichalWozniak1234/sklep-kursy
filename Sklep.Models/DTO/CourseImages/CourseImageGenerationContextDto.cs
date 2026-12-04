namespace Sklep.Models.DTO.CourseImages;

public class CourseImageGenerationContextDto
{
    public int CourseId { get; set; }
    public string CourseCode { get; set; } = string.Empty;
    public string SubjectTitle { get; set; } = string.Empty;
    public string SubjectDescription { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
}
