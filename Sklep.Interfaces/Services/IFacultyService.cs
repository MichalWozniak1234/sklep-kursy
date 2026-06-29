using Sklep.Models.DTO.Faculties;
using Sklep.Models.Requests.Faculties;

namespace Sklep.Interfaces.Services;

public interface IFacultyService
{
    Task<IList<FacultyDto>> GetAllFaculties();
    Task<FacultyDto?> GetFaculty(int id);
    Task<FacultyDto> CreateFaculty(CreateFacultyRequest request);
    Task<FacultyDto?> UpdateFaculty(UpdateFacultyRequest request);
    Task DeleteFaculty(int id);
}
