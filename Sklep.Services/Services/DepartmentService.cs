using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Departments;
using Sklep.Models.Requests.Departments;

namespace Sklep.Services.Services;

public class DepartmentService : IDepartmentService
{
    private readonly IDepartmentRepository _departmentRepository;

    public DepartmentService(IDepartmentRepository departmentRepository)
    {
        _departmentRepository = departmentRepository;
    }

    public async Task<IList<DepartmentDto>> GetAllDepartments()
    {
        return await _departmentRepository.GetAllAsync();
    }

    public async Task<DepartmentDto?> GetDepartment(int id)
    {
        return await _departmentRepository.GetByIdAsync(id);
    }

    public async Task<DepartmentDto> CreateDepartment(CreateDepartmentRequest request)
    {
        ValidateName(request.Name);
        return await _departmentRepository.CreateAsync(request);
    }

    public async Task<DepartmentDto?> UpdateDepartment(UpdateDepartmentRequest request)
    {
        ValidateName(request.Name);
        return await _departmentRepository.UpdateAsync(request);
    }

    public async Task DeleteDepartment(int id)
    {
        await _departmentRepository.DeleteAsync(id);
    }

    private static void ValidateName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException("Uzupelnij nazwe dzialu.", nameof(name));
        }
    }
}
