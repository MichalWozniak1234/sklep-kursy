using Sklep.Models.DTO.CourseImages;

namespace Sklep.Interfaces.Services;

public interface ICourseAiImageService
{
    Task<byte[]> GenerateImageAsync(
        CourseImageGenerationContextDto context,
        CancellationToken cancellationToken = default);
}
