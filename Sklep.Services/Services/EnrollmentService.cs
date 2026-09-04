using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Services.Services;

public class EnrollmentService : IEnrollmentService
{
    private readonly IEnrollmentRepository _enrollmentRepository;

    public EnrollmentService(IEnrollmentRepository enrollmentRepository)
    {
        _enrollmentRepository = enrollmentRepository;
    }

    public Task<PagedResult<EnrollmentListItemDto>> GetEnrollmentList(EnrollmentListQuery query)
    {
        return _enrollmentRepository.GetEnrollmentListAsync(query);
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
