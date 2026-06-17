using Sklep.Models.DTO.Departments;
using Sklep.Models.Requests.Departments;

namespace Sklep.Interfaces.Repositories;

public interface IDepartmentRepository
{
    Task<IList<DepartmentDto>> GetAllAsync();
    Task<DepartmentDto?> GetByIdAsync(int id);
    Task<DepartmentDto> CreateAsync(CreateDepartmentRequest request);
    Task<DepartmentDto?> UpdateAsync(UpdateDepartmentRequest request);
    Task DeleteAsync(int id);
}
