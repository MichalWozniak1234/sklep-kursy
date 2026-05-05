using Sklep.Models.DTO.LecturerTitles;
using Sklep.Models.Requests.LecturerTitles;

namespace Sklep.Interfaces.Services
{
    public interface ILecturerTitleService
    {
        Task<IList<LecturerTitleDto>> GetAllLecturerTitles();
        Task<LecturerTitleDto?> GetLecturerTitle(int id);
        Task<LecturerTitleDto> CreateLecturerTitle(CreateLecturerTitleRequest request);
        Task<LecturerTitleDto?> UpdateLecturerTitle(UpdateLecturerTitleRequest request);
        Task DeleteLecturerTitle(int id);
    }
}
