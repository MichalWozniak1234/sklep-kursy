namespace Sklep.Models.Options;

public class CourseImageOptions
{
    public const string SectionName = "CourseImages";

    public string StoragePath { get; set; } = "../Uploads/Courses";

    public string PublicPath { get; set; } = "/uploads/courses";

    public long MaxFileSizeBytes { get; set; } = 5 * 1024 * 1024;
}
