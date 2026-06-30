using Sklep.Models.DTO.Faculties;
using Sklep.Models.Requests.Faculties;

namespace Sklep.Interfaces.Repositories;

public interface IFacultyRepository
{
    Task<IList<FacultyDto>> GetAllAsync();
    Task<FacultyDto?> GetByIdAsync(int id);
    Task<FacultyDto> CreateAsync(CreateFacultyRequest request);
    Task<FacultyDto?> UpdateAsync(UpdateFacultyRequest request);
    Task DeleteAsync(int id);
}
