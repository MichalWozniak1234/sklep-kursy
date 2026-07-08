using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models;
using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Infrastructure.Repositories;

public class ScheduleStandardBlockRepository : BaseRepository, IScheduleStandardBlockRepository
{
    private const int MinMinutes = 0;
    private const int MaxMinutes = 24 * 60;

    public ScheduleStandardBlockRepository(SklepDbContext context) : base(context)
    {
    }

    public async Task<IReadOnlyList<ScheduleStandardBlockDto>> GetActiveStandardBlocksAsync()
    {
        var blocks = await Context.ScheduleStandardBlocks
            .AsNoTracking()
            .Where(block => block.IsActive)
            .OrderBy(block => block.SortOrder)
            .Select(block => new
            {
                block.SortOrder,
                block.StartMinutes,
                block.EndMinutes,
            })
            .ToListAsync();

        if (blocks.Count == 0)
        {
            return ScheduleStandardBlockDefaults.CreateDefaultBlockDtos();
        }

        return blocks
            .Select(block => ScheduleStandardBlockDefaults.ToDto(
                block.SortOrder,
                block.StartMinutes,
                block.EndMinutes))
            .ToList();
    }

    public async Task<IList<ScheduleStandardBlockAdminDto>> GetAllAsync()
    {
        var blocks = await Context.ScheduleStandardBlocks
            .AsNoTracking()
            .OrderBy(block => block.SortOrder)
            .ThenBy(block => block.Id)
            .ToListAsync();

        return blocks.Select(ToAdminDto).ToList();
    }

    public async Task<ScheduleStandardBlockAdminDto?> GetByIdAsync(int id)
    {
        var block = await Context.ScheduleStandardBlocks
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == id);

        return block is null ? null : ToAdminDto(block);
    }

    public async Task<ScheduleStandardBlockAdminDto> CreateAsync(CreateScheduleStandardBlockRequest request)
    {
        ValidateRequest(request.SortOrder, request.StartMinutes, request.EndMinutes, request.IsActive, null);

        var block = new ScheduleStandardBlock
        {
            SortOrder = request.SortOrder,
            StartMinutes = request.StartMinutes,
            EndMinutes = request.EndMinutes,
            IsActive = request.IsActive,
        };

        Context.ScheduleStandardBlocks.Add(block);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(block.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanego bloku harmonogramu.");
    }

    public async Task<ScheduleStandardBlockAdminDto?> UpdateAsync(UpdateScheduleStandardBlockRequest request)
    {
        var block = await Context.ScheduleStandardBlocks
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (block is null)
        {
            return null;
        }

        ValidateRequest(request.SortOrder, request.StartMinutes, request.EndMinutes, request.IsActive, request.Id);

        block.SortOrder = request.SortOrder;
        block.StartMinutes = request.StartMinutes;
        block.EndMinutes = request.EndMinutes;
        block.IsActive = request.IsActive;
        await Context.SaveChangesAsync();

        return await GetByIdAsync(block.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var block = await Context.ScheduleStandardBlocks
            .FirstOrDefaultAsync(item => item.Id == id);

        if (block is null)
        {
            return;
        }

        block.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    private void ValidateRequest(
        int sortOrder,
        int startMinutes,
        int endMinutes,
        bool isActive,
        int? excludeId)
    {
        if (sortOrder < 0)
        {
            throw new InvalidOperationException("Kolejnosc bloku nie moze byc ujemna.");
        }

        if (startMinutes < MinMinutes || endMinutes > MaxMinutes)
        {
            throw new InvalidOperationException("Godziny bloku musza miescic sie w zakresie 00:00-24:00.");
        }

        if (startMinutes >= endMinutes)
        {
            throw new InvalidOperationException("Godzina zakonczenia bloku musi byc pozniejsza niz rozpoczecia.");
        }

        if (!isActive)
        {
            return;
        }

        var activeBlocks = Context.ScheduleStandardBlocks
            .AsNoTracking()
            .Where(block => block.IsActive && (excludeId == null || block.Id != excludeId))
            .Select(block => new BlockRange(block.Id, block.SortOrder, block.StartMinutes, block.EndMinutes))
            .ToList();

        if (activeBlocks.Any(block => block.SortOrder == sortOrder))
        {
            throw new InvalidOperationException("Aktywny blok o tej kolejnosci juz istnieje.");
        }

        var candidate = new BlockRange(excludeId ?? -1, sortOrder, startMinutes, endMinutes);
        if (activeBlocks.Any(existing => RangesOverlap(existing, candidate)))
        {
            throw new InvalidOperationException("Aktywny blok naklada sie z innym aktywnym blokiem.");
        }
    }

    private static bool RangesOverlap(BlockRange left, BlockRange right)
    {
        return left.StartMinutes < right.EndMinutes && right.StartMinutes < left.EndMinutes;
    }

    private static ScheduleStandardBlockAdminDto ToAdminDto(ScheduleStandardBlock block)
    {
        var dto = ScheduleStandardBlockDefaults.ToDto(block.SortOrder, block.StartMinutes, block.EndMinutes);
        return new ScheduleStandardBlockAdminDto
        {
            Id = block.Id,
            SortOrder = block.SortOrder,
            StartMinutes = block.StartMinutes,
            EndMinutes = block.EndMinutes,
            IsActive = block.IsActive,
            Label = dto.Label,
        };
    }

    private sealed record BlockRange(int Id, int SortOrder, int StartMinutes, int EndMinutes);
}
