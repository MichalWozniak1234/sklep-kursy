using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Interfaces.Services
{
    public interface IEnrollmentService
    {
        Task<PagedResult<EnrollmentListItemDto>> GetEnrollmentList(EnrollmentListQuery query);
        Task<EnrollmentFormDto?> GetEnrollmentForm(int id);
        Task UpdateEnrollmentStatus(UpdateEnrollmentStatusRequest request);
    }
}
