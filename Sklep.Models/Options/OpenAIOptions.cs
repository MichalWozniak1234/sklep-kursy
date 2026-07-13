namespace Sklep.Models.Options;

public class OpenAIOptions
{
    public const string SectionName = "OpenAI";

    public string ApiKey { get; set; } = string.Empty;

    public string ImageModel { get; set; } = "gpt-image-1";

    public string ImageSize { get; set; } = "1536x1024";

    public string ImageQuality { get; set; } = "medium";
}
