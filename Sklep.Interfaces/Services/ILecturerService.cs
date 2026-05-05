using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Interfaces.Services
{
    public interface ILecturerService
    {
        Task<IList<LecturerDto>> GetAllLecturers();

        Task<LecturerDto?> GetLecturer(int id);

        Task<LecturerDto> CreateLecturer(CreateLecturerRequest request);

        Task<LecturerDto?> UpdateLecturer(UpdateLecturerRequest request);

        Task DeleteLecturer(int id);
    }
}
