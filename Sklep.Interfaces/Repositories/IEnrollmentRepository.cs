using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Interfaces.Repositories;

public interface IEnrollmentRepository
{
    Task<IList<EnrollmentDto>> GetAllAsync();
    Task<EnrollmentDto?> GetByIdAsync(int id);
    Task UpdateStatusAsync(UpdateEnrollmentStatusRequest request);
}
