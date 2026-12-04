using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Syllabus;
using Sklep.Models.Requests.Syllabus;

namespace Sklep.Services.Services;

public class PortalCourseSyllabusService : IPortalCourseSyllabusService
{
    private readonly IPortalCourseSyllabusRepository _repository;

    public PortalCourseSyllabusService(IPortalCourseSyllabusRepository repository)
    {
        _repository = repository;
    }

    public Task<CourseSyllabusDto?> GetForStudentAsync(string userId, int courseId) =>
        _repository.GetForStudentAsync(userId, courseId);

    public Task<CourseSyllabusDto?> GetForLecturerAsync(string userId, int courseId) =>
        _repository.GetForLecturerAsync(userId, courseId);

    public Task<CourseSyllabusDto?> SaveForLecturerAsync(
        string userId,
        int courseId,
        SaveCourseSyllabusRequest request) =>
        _repository.SaveForLecturerAsync(userId, courseId, request);
}
