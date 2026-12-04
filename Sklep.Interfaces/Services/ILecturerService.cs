using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Interfaces.Services
{
    public interface ILecturerService
    {
        Task<PagedResult<LecturerListItemDto>> GetLecturerList(LecturerListQuery query);

        Task<PagedResult<LecturerPickerDto>> GetLecturerPickerList(LecturerPickerListQuery query);

        Task<IList<LecturerPickerDto>> GetLecturerPickerItems();

        Task<LecturerFormDto?> GetLecturerForm(int id);

        Task<LecturerFormDto> CreateLecturer(CreateLecturerRequest request);

        Task<LecturerFormDto?> UpdateLecturer(UpdateLecturerRequest request);

        Task DeleteLecturer(int id);
    }
}
