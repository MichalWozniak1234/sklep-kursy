using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.ScheduleHolidays;
using Sklep.Models.Requests.ScheduleHolidays;

namespace Sklep.Infrastructure.Repositories;

public class ScheduleHolidayRepository : BaseRepository, IScheduleHolidayRepository
{
    public ScheduleHolidayRepository(SklepDbContext context) : base(context)
    {
    }

    public async Task<IList<ScheduleHolidayDto>> GetAllAsync()
    {
        return await Context.ScheduleHolidays
            .AsNoTracking()
            .OrderBy(holiday => holiday.Date)
            .ThenBy(holiday => holiday.Name)
            .Select(holiday => new ScheduleHolidayDto
            {
                Id = holiday.Id,
                Date = holiday.Date,
                Name = holiday.Name,
                IsActive = holiday.IsActive,
            })
            .ToListAsync();
    }

    public async Task<ScheduleHolidayDto?> GetByIdAsync(int id)
    {
        return await Context.ScheduleHolidays
            .AsNoTracking()
            .Where(holiday => holiday.Id == id)
            .Select(holiday => new ScheduleHolidayDto
            {
                Id = holiday.Id,
                Date = holiday.Date,
                Name = holiday.Name,
                IsActive = holiday.IsActive,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<ScheduleHolidayDto> CreateAsync(CreateScheduleHolidayRequest request)
    {
        var trimmedName = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa dnia wolnego jest wymagana.");
        }

        var dateExists = await Context.ScheduleHolidays
            .AnyAsync(holiday => holiday.Date == request.Date);

        if (dateExists)
        {
            throw new InvalidOperationException("Dzien wolny dla tej daty juz istnieje.");
        }

        var holiday = new ScheduleHoliday
        {
            Date = request.Date,
            Name = trimmedName,
            IsActive = request.IsActive,
        };

        Context.ScheduleHolidays.Add(holiday);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(holiday.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanego dnia wolnego.");
    }

    public async Task<ScheduleHolidayDto?> UpdateAsync(UpdateScheduleHolidayRequest request)
    {
        var holiday = await Context.ScheduleHolidays
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (holiday is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa dnia wolnego jest wymagana.");
        }

        var dateExists = await Context.ScheduleHolidays
            .AnyAsync(item => item.Date == request.Date && item.Id != request.Id);

        if (dateExists)
        {
            throw new InvalidOperationException("Dzien wolny dla tej daty juz istnieje.");
        }

        holiday.Date = request.Date;
        holiday.Name = trimmedName;
        holiday.IsActive = request.IsActive;
        await Context.SaveChangesAsync();

        return await GetByIdAsync(holiday.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var holiday = await Context.ScheduleHolidays
            .FirstOrDefaultAsync(item => item.Id == id);

        if (holiday is null)
        {
            return;
        }

        holiday.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
