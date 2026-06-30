using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Interfaces.Services
{
    public interface IEnrollmentService
    {
        Task<IList<EnrollmentListItemDto>> GetEnrollmentList();
        Task<EnrollmentFormDto?> GetEnrollmentForm(int id);
        Task UpdateEnrollmentStatus(UpdateEnrollmentStatusRequest request);
    }
}
