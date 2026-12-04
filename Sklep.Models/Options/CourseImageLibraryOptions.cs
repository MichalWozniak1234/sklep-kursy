namespace Sklep.Models.Options;

public class CourseImageLibraryOptions
{
    public const string SectionName = "CourseImageLibrary";

    public string StoragePath { get; set; } = "../Uploads/CourseImageLibrary";

    public string PublicPath { get; set; } = "/uploads/course-image-library";

    public long MaxFileSizeBytes { get; set; } = 5 * 1024 * 1024;
}
