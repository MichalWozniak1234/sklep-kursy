using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Faculties;
using Sklep.Models.Requests.Faculties;

namespace Sklep.Services.Services;

public class FacultyService : IFacultyService
{
    private readonly IFacultyRepository _repository;

    public FacultyService(IFacultyRepository repository)
    {
        _repository = repository;
    }

    public Task<IList<FacultyDto>> GetAllFaculties() => _repository.GetAllAsync();
    public Task<FacultyDto?> GetFaculty(int id) => _repository.GetByIdAsync(id);
    public Task<FacultyDto> CreateFaculty(CreateFacultyRequest request) => _repository.CreateAsync(request);
    public Task<FacultyDto?> UpdateFaculty(UpdateFacultyRequest request) => _repository.UpdateAsync(request);
    public Task DeleteFaculty(int id) => _repository.DeleteAsync(id);
}
