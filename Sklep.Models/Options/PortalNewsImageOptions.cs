namespace Sklep.Models.Options;

public class PortalNewsImageOptions
{
    public const string SectionName = "PortalNewsImages";

    public string StoragePath { get; set; } = "../Uploads/PortalNews";

    public string PublicPath { get; set; } = "/uploads/portal-news";

    public long MaxFileSizeBytes { get; set; } = 5 * 1024 * 1024;
}
