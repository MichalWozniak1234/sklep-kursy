using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Interfaces.Repositories;

public interface ILecturerRepository
{
    Task<PagedResult<LecturerListItemDto>> GetLecturerListAsync(LecturerListQuery query);
    Task<PagedResult<LecturerPickerDto>> GetLecturerPickerListAsync(LecturerPickerListQuery query);
    Task<IList<LecturerPickerDto>> GetLecturerPickerItemsAsync();
    Task<LecturerFormDto?> GetLecturerFormByIdAsync(int id);
    Task<LecturerFormDto> CreateLecturerAsync(CreateLecturerRequest request);
    Task<LecturerFormDto?> UpdateLecturerAsync(UpdateLecturerRequest request);
    Task DeleteLecturerAsync(int id);
}
