using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Services.Services;

public class LecturerService : ILecturerService
{
    private readonly ILecturerRepository _lecturerRepository;

    public LecturerService(ILecturerRepository lecturerRepository)
    {
        _lecturerRepository = lecturerRepository;
    }

    public async Task<IList<LecturerDto>> GetAllLecturers()
    {
        return await _lecturerRepository.GetAllAsync();
    }

    public async Task<LecturerDto?> GetLecturer(int id)
    {
        return await _lecturerRepository.GetByIdAsync(id);
    }

    public async Task CreateLecturer(CreateLecturerRequest request)
    {
        await _lecturerRepository.CreateAsync(request);
    }

    public async Task UpdateLecturer(UpdateLecturerRequest request)
    {
        await _lecturerRepository.UpdateAsync(request);
    }

    public async Task DeleteLecturer(int id)
    {
        await _lecturerRepository.DeleteAsync(id);
    }
}
