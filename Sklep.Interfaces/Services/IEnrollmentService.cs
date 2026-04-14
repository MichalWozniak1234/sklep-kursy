using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Interfaces.Services
{
    public interface IEnrollmentService
    {
        Task<IList<EnrollmentDto>> GetAllEnrollments();
        Task<EnrollmentDto?> GetEnrollment(int id);
        Task UpdateEnrollmentStatus(UpdateEnrollmentStatusRequest request);
    }
}
