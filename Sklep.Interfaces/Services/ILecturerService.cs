using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Interfaces.Services
{
    public interface ILecturerService
    {
        Task<IList<LecturerDto>> GetAllLecturers();

        Task<LecturerDto?> GetLecturer(int id);

        Task CreateLecturer(CreateLecturerRequest request);

        Task UpdateLecturer(UpdateLecturerRequest request);

        Task DeleteLecturer(int id);
    }
}
