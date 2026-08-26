using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.CourseMaterials;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Services.Services;

public class PortalCourseMaterialService : IPortalCourseMaterialService
{
    private readonly IPortalCourseMaterialRepository _repository;

    public PortalCourseMaterialService(IPortalCourseMaterialRepository repository)
    {
        _repository = repository;
    }

    public Task<CourseDeliveryMaterialLibraryDto?> GetLibraryForStudentAsync(
        string userId,
        int courseId,
        int deliveryId) =>
        _repository.GetLibraryForStudentAsync(userId, courseId, deliveryId);

    public Task<CourseDeliveryMaterialLibraryDto?> GetLibraryForLecturerAsync(
        string userId,
        int courseId,
        int deliveryId) =>
        _repository.GetLibraryForLecturerAsync(userId, courseId, deliveryId);

    public Task<CourseDeliveryMaterialFolderDto?> CreateFolderAsync(
        string userId,
        int courseId,
        CreateCourseMaterialFolderRequest request) =>
        _repository.CreateFolderAsync(userId, courseId, request);

    public Task<CourseDeliveryMaterialFolderDto?> UpdateFolderAsync(
        string userId,
        int courseId,
        int folderId,
        UpdateCourseMaterialFolderRequest request) =>
        _repository.UpdateFolderAsync(userId, courseId, folderId, request);

    public Task<IList<string>?> DeleteFolderAsync(string userId, int courseId, int folderId) =>
        _repository.DeleteFolderAsync(userId, courseId, folderId);

    public Task<CourseDeliveryMaterialItemDto?> CreateMaterialAsync(
        string userId,
        int courseId,
        int deliveryId,
        int? folderId,
        string title) =>
        _repository.CreateMaterialAsync(userId, courseId, deliveryId, folderId, title);

    public Task<CourseDeliveryMaterialItemDto?> UpdateMaterialAsync(
        string userId,
        int courseId,
        int materialId,
        UpdateCourseMaterialRequest request) =>
        _repository.UpdateMaterialAsync(userId, courseId, materialId, request);

    public Task<CourseDeliveryMaterialItemDto?> UpdateMaterialAttachmentAsync(
        string userId,
        int courseId,
        int materialId,
        string attachmentUrl,
        string fileName) =>
        _repository.UpdateMaterialAttachmentAsync(userId, courseId, materialId, attachmentUrl, fileName);

    public Task<string?> DeleteMaterialAsync(string userId, int courseId, int materialId) =>
        _repository.DeleteMaterialAsync(userId, courseId, materialId);
}
