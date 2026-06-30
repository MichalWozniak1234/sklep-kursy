using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.JobPositions;
using Sklep.Models.Requests.JobPositions;

namespace Sklep.Infrastructure.Repositories;

public class JobPositionRepository : BaseRepository, IJobPositionRepository
{
    public JobPositionRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<JobPositionDto>> GetAllAsync()
    {
        return await Context.JobPositions
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new JobPositionDto
            {
                Id = item.Id,
                Name = item.Name,
                Code = item.Code
            })
            .ToListAsync();
    }

    public async Task<JobPositionDto?> GetByIdAsync(int id)
    {
        return await Context.JobPositions
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new JobPositionDto
            {
                Id = item.Id,
                Name = item.Name,
                Code = item.Code
            })
            .FirstOrDefaultAsync();
    }

    public async Task<JobPositionDto> CreateAsync(CreateJobPositionRequest request)
    {
        var jobPosition = new JobPosition
        {
            Name = request.Name.Trim(),
            Code = request.Code.Trim()
        };

        Context.JobPositions.Add(jobPosition);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(jobPosition.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanej funkcji.");
    }

    public async Task<JobPositionDto?> UpdateAsync(UpdateJobPositionRequest request)
    {
        var item = await Context.JobPositions
            .FirstOrDefaultAsync(jobPosition => jobPosition.Id == request.Id);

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
        var item = await Context.JobPositions
            .Include(jobPosition => jobPosition.Workers)
            .FirstOrDefaultAsync(jobPosition => jobPosition.Id == id);

        if (item is null)
        {
            return;
        }

        if (item.Workers.Any(worker => !worker.IsDeleted))
        {
            throw new InvalidOperationException("Nie mozna usunac funkcji przypisanej do pracownikow.");
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
