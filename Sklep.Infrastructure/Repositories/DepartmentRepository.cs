using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Departments;
using Sklep.Models.Requests.Departments;

namespace Sklep.Infrastructure.Repositories;

public class DepartmentRepository : BaseRepository, IDepartmentRepository
{
    public DepartmentRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<DepartmentDto>> GetAllAsync()
    {
        return await Context.Departments
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new DepartmentDto
            {
                Id = item.Id,
                Name = item.Name,
                Code = item.Code
            })
            .ToListAsync();
    }

    public async Task<DepartmentDto?> GetByIdAsync(int id)
    {
        return await Context.Departments
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new DepartmentDto
            {
                Id = item.Id,
                Name = item.Name,
                Code = item.Code
            })
            .FirstOrDefaultAsync();
    }

    public async Task<DepartmentDto> CreateAsync(CreateDepartmentRequest request)
    {
        var department = new Department
        {
            Name = request.Name.Trim(),
            Code = request.Code.Trim()
        };

        Context.Departments.Add(department);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(department.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanego dzialu.");
    }

    public async Task<DepartmentDto?> UpdateAsync(UpdateDepartmentRequest request)
    {
        var item = await Context.Departments
            .FirstOrDefaultAsync(department => department.Id == request.Id);

        if (item is null)
        {
            return null;
        }

        item.Name = request.Name.Trim();
        item.Code = request.Code.Trim();
        await Context.SaveChangesAsync();

        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.Departments
            .Include(department => department.Workers)
            .FirstOrDefaultAsync(department => department.Id == id);

        if (item is null)
        {
            return;
        }

        if (item.Workers.Any(worker => !worker.IsDeleted))
        {
            throw new InvalidOperationException("Nie mozna usunac dzialu przypisanego do pracownikow.");
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
