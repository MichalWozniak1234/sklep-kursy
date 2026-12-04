namespace Sklep.Models.Requests.CourseImages;

public class UpdateCourseImageLibraryItemRequest
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public bool IsActive { get; set; }
}
