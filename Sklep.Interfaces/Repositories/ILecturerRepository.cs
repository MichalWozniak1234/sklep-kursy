using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Interfaces.Repositories;

public interface ILecturerRepository
{
    Task<IList<LecturerDto>> GetAllAsync();
    Task<LecturerDto?> GetByIdAsync(int id);
    Task<LecturerDto> CreateAsync(CreateLecturerRequest request);
    Task<LecturerDto?> UpdateAsync(UpdateLecturerRequest request);
    Task DeleteAsync(int id);
}
