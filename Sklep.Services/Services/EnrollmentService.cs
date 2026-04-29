using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Services.Services;

public class EnrollmentService : IEnrollmentService
{
    private readonly IEnrollmentRepository _enrollmentRepository;

    public EnrollmentService(IEnrollmentRepository enrollmentRepository)
    {
        _enrollmentRepository = enrollmentRepository;
    }

    public async Task<IList<EnrollmentDto>> GetAllEnrollments()
    {
        return await _enrollmentRepository.GetAllAsync();
    }

    public async Task<EnrollmentDto?> GetEnrollment(int id)
    {
        return await _enrollmentRepository.GetByIdAsync(id);
    }

    public async Task UpdateEnrollmentStatus(UpdateEnrollmentStatusRequest request)
    {
        await _enrollmentRepository.UpdateStatusAsync(request);
    }
}
