using Sklep.Models.DTO.Departments;
using Sklep.Models.Requests.Departments;

namespace Sklep.Interfaces.Services;

public interface IDepartmentService
{
    Task<IList<DepartmentDto>> GetAllDepartments();
    Task<DepartmentDto?> GetDepartment(int id);
    Task<DepartmentDto> CreateDepartment(CreateDepartmentRequest request);
    Task<DepartmentDto?> UpdateDepartment(UpdateDepartmentRequest request);
    Task DeleteDepartment(int id);
}
