using Sklep.Models.DTO.CourseMaterials;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Interfaces.Repositories;

public interface IPortalCourseMaterialRepository
{
    Task<CourseDeliveryMaterialLibraryDto?> GetLibraryForStudentAsync(string userId, int courseId, int deliveryId);

    Task<CourseDeliveryMaterialLibraryDto?> GetLibraryForLecturerAsync(string userId, int courseId, int deliveryId);

    Task<CourseDeliveryMaterialFolderDto?> CreateFolderAsync(
        string userId,
        int courseId,
        CreateCourseMaterialFolderRequest request);

    Task<CourseDeliveryMaterialFolderDto?> UpdateFolderAsync(
        string userId,
        int courseId,
        int folderId,
        UpdateCourseMaterialFolderRequest request);

    Task<IList<string>?> DeleteFolderAsync(string userId, int courseId, int folderId);

    Task<CourseDeliveryMaterialItemDto?> CreateMaterialAsync(
        string userId,
        int courseId,
        int deliveryId,
        int? folderId,
        string title);

    Task<CourseDeliveryMaterialItemDto?> UpdateMaterialAsync(
        string userId,
        int courseId,
        int materialId,
        UpdateCourseMaterialRequest request);

    Task<CourseDeliveryMaterialItemDto?> UpdateMaterialAttachmentAsync(
        string userId,
        int courseId,
        int materialId,
        string attachmentUrl,
        string fileName);

    Task<string?> DeleteMaterialAsync(string userId, int courseId, int materialId);
}
