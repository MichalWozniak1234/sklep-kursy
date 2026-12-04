using Sklep.Models.DTO.Students;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Students;

namespace Sklep.Interfaces.Repositories;

public interface IStudentRepository
{
    Task<PagedResult<StudentListItemDto>> GetStudentListAsync(StudentListQuery query);
    Task<PagedResult<StudentPickerDto>> GetStudentPickerItemsAsync(StudentPickerListQuery query);
    Task<StudentFormDto?> GetStudentFormByIdAsync(int id);
    Task<StudentFormDto> CreateStudentAsync(CreateStudentRequest request);
    Task<StudentFormDto?> UpdateStudentAsync(UpdateStudentRequest request);
    Task<bool> DeleteStudentAsync(int id);
    Task<bool> IsActivePortalStudentAccountAsync(string userId);
}
