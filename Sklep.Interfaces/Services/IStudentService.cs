using Sklep.Models.DTO.Students;
using Sklep.Models.Requests.Students;

namespace Sklep.Interfaces.Services;

public interface IStudentService
{
    Task<IList<StudentListItemDto>> GetStudentList();
    Task<IList<StudentPickerDto>> GetStudentPickerItems();
    Task<StudentFormDto?> GetStudentForm(int id);
    Task<StudentFormDto> CreateStudent(CreateStudentRequest request);
    Task<StudentFormDto?> UpdateStudent(UpdateStudentRequest request);
    Task DeleteStudent(int id);
}
