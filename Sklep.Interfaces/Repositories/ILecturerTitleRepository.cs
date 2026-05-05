using Sklep.Models.DTO.LecturerTitles;
using Sklep.Models.Requests.LecturerTitles;

namespace Sklep.Interfaces.Repositories;

public interface ILecturerTitleRepository
{
    Task<IList<LecturerTitleDto>> GetAllAsync();
    Task<LecturerTitleDto?> GetByIdAsync(int id);
    Task<LecturerTitleDto> CreateAsync(CreateLecturerTitleRequest request);
    Task<LecturerTitleDto?> UpdateAsync(UpdateLecturerTitleRequest request);
    Task DeleteAsync(int id);
}
