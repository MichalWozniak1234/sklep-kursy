using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Students;
using Sklep.Models.Requests.Students;

namespace Sklep.Services.Services;

public class StudentService : IStudentService
{
    private readonly IStudentRepository _studentRepository;

    public StudentService(IStudentRepository studentRepository)
    {
        _studentRepository = studentRepository;
    }

    public async Task<IList<StudentListItemDto>> GetStudentList()
    {
        return await _studentRepository.GetStudentListAsync();
    }

    public async Task<IList<StudentPickerDto>> GetStudentPickerItems()
    {
        return await _studentRepository.GetStudentPickerItemsAsync();
    }

    public async Task<StudentFormDto?> GetStudentForm(int id)
    {
        return await _studentRepository.GetStudentFormByIdAsync(id);
    }

    public async Task<StudentFormDto> CreateStudent(CreateStudentRequest request)
    {
        return await _studentRepository.CreateStudentAsync(request);
    }

    public async Task<StudentFormDto?> UpdateStudent(UpdateStudentRequest request)
    {
        return await _studentRepository.UpdateStudentAsync(request);
    }

    public async Task DeleteStudent(int id)
    {
        await _studentRepository.DeleteStudentAsync(id);
    }
}
