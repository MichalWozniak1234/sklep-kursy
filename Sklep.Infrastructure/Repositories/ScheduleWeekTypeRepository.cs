using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.ScheduleWeekTypes;
using Sklep.Models.Requests.ScheduleWeekTypes;

namespace Sklep.Infrastructure.Repositories;

public class ScheduleWeekTypeRepository : BaseRepository, IScheduleWeekTypeRepository
{
    public ScheduleWeekTypeRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<ScheduleWeekTypeDto>> GetAllAsync()
    {
        return await Context.ScheduleWeekTypes
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new ScheduleWeekTypeDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .ToListAsync();
    }

    public async Task<ScheduleWeekTypeDto?> GetByIdAsync(int id)
    {
        return await Context.ScheduleWeekTypes
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new ScheduleWeekTypeDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<ScheduleWeekTypeDto> CreateAsync(CreateScheduleWeekTypeRequest request)
    {
        var trimmedName = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa typu tygodnia jest wymagana.");
        }

        var nameExists = await Context.ScheduleWeekTypes
            .AnyAsync(item => item.Name == trimmedName);

        if (nameExists)
        {
            throw new InvalidOperationException("Typ tygodnia o tej nazwie juz istnieje.");
        }

        var weekType = new ScheduleWeekType
        {
            Name = trimmedName,
        };

        Context.ScheduleWeekTypes.Add(weekType);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(weekType.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanego typu tygodnia.");
    }

    public async Task<ScheduleWeekTypeDto?> UpdateAsync(UpdateScheduleWeekTypeRequest request)
    {
        var item = await Context.ScheduleWeekTypes
            .FirstOrDefaultAsync(weekType => weekType.Id == request.Id);

        if (item is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa typu tygodnia jest wymagana.");
        }

        var nameExists = await Context.ScheduleWeekTypes
            .AnyAsync(weekType => weekType.Name == trimmedName && weekType.Id != request.Id);

        if (nameExists)
        {
            throw new InvalidOperationException("Typ tygodnia o tej nazwie juz istnieje.");
        }

        item.Name = trimmedName;
        await Context.SaveChangesAsync();

        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.ScheduleWeekTypes
            .FirstOrDefaultAsync(weekType => weekType.Id == id);

        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
