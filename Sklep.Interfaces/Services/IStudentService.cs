using Sklep.Models.DTO.Students;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Students;

namespace Sklep.Interfaces.Services;

public interface IStudentService
{
    Task<PagedResult<StudentListItemDto>> GetStudentList(StudentListQuery query);
    Task<PagedResult<StudentPickerDto>> GetStudentPickerItems(StudentPickerListQuery query);
    Task<StudentFormDto?> GetStudentForm(int id);
    Task<StudentFormDto> CreateStudent(CreateStudentRequest request);
    Task<StudentFormDto?> UpdateStudent(UpdateStudentRequest request);
    Task DeleteStudent(int id);
}
