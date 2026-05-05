using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.LecturerTitles;
using Sklep.Models.Requests.LecturerTitles;

namespace Sklep.Services.Services;

public class LecturerTitleService : ILecturerTitleService
{
    private readonly ILecturerTitleRepository _lecturerTitleRepository;

    public LecturerTitleService(ILecturerTitleRepository lecturerTitleRepository)
    {
        _lecturerTitleRepository = lecturerTitleRepository;
    }

    public async Task<IList<LecturerTitleDto>> GetAllLecturerTitles()
    {
        return await _lecturerTitleRepository.GetAllAsync();
    }

    public async Task<LecturerTitleDto?> GetLecturerTitle(int id)
    {
        return await _lecturerTitleRepository.GetByIdAsync(id);
    }

    public async Task<LecturerTitleDto> CreateLecturerTitle(CreateLecturerTitleRequest request)
    {
        return await _lecturerTitleRepository.CreateAsync(request);
    }

    public async Task<LecturerTitleDto?> UpdateLecturerTitle(UpdateLecturerTitleRequest request)
    {
        return await _lecturerTitleRepository.UpdateAsync(request);
    }

    public async Task DeleteLecturerTitle(int id)
    {
        await _lecturerTitleRepository.DeleteAsync(id);
    }
}
