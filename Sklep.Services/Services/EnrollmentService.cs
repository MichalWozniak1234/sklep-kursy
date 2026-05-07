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

    public async Task<IList<EnrollmentListItemDto>> GetEnrollmentList()
    {
        return await _enrollmentRepository.GetEnrollmentListAsync();
    }

    public async Task<EnrollmentFormDto?> GetEnrollmentForm(int id)
    {
        return await _enrollmentRepository.GetEnrollmentFormByIdAsync(id);
    }

    public async Task UpdateEnrollmentStatus(UpdateEnrollmentStatusRequest request)
    {
        await _enrollmentRepository.UpdateStatusAsync(request);
    }
}
