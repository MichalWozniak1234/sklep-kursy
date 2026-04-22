using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Interfaces.Repositories;

public interface ILecturerRepository
{
    Task<IList<LecturerDto>> GetAllAsync();
    Task<LecturerDto?> GetByIdAsync(int id);
    Task CreateAsync(CreateLecturerRequest request);
    Task UpdateAsync(UpdateLecturerRequest request);
    Task DeleteAsync(int id);
}
