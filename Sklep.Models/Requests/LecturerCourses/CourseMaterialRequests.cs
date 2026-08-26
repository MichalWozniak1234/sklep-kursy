namespace Sklep.Models.Requests.LecturerCourses;

public class CreateCourseMaterialFolderRequest
{
    public int CourseDeliveryId { get; set; }
    public int? ParentFolderId { get; set; }
    public string Name { get; set; } = string.Empty;
}

public class UpdateCourseMaterialFolderRequest
{
    public string? Name { get; set; }
    public int? ParentFolderId { get; set; }
    public bool MoveToRoot { get; set; }
    public int? SortOrder { get; set; }
}

public class UpdateCourseMaterialRequest
{
    public string? Title { get; set; }
    public int? FolderId { get; set; }
    public bool MoveToRoot { get; set; }
    public int? SortOrder { get; set; }
    public bool? IsPublished { get; set; }
}
