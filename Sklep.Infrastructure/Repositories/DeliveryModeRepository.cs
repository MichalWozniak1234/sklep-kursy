using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.DeliveryModes;
using Sklep.Models.Requests.DeliveryModes;

namespace Sklep.Infrastructure.Repositories;

public class DeliveryModeRepository : BaseRepository, IDeliveryModeRepository
{
    public DeliveryModeRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<DeliveryModeDto>> GetAllAsync()
    {
        return await Context.DeliveryModes
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new DeliveryModeDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .ToListAsync();
    }

    public async Task<DeliveryModeDto?> GetByIdAsync(int id)
    {
        return await Context.DeliveryModes
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new DeliveryModeDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<DeliveryModeDto> CreateAsync(CreateDeliveryModeRequest request)
    {
        var trimmedName = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa trybu realizacji jest wymagana.");
        }

        var nameExists = await Context.DeliveryModes
            .AnyAsync(item => item.Name == trimmedName);

        if (nameExists)
        {
            throw new InvalidOperationException("Tryb realizacji o tej nazwie już istnieje.");
        }

        var deliveryMode = new DeliveryMode
        {
            Name = trimmedName,
        };

        Context.DeliveryModes.Add(deliveryMode);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(deliveryMode.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanego trybu realizacji.");
    }

    public async Task<DeliveryModeDto?> UpdateAsync(UpdateDeliveryModeRequest request)
    {
        var item = await Context.DeliveryModes
            .FirstOrDefaultAsync(deliveryMode => deliveryMode.Id == request.Id);

        if (item is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa trybu realizacji jest wymagana.");
        }

        var nameExists = await Context.DeliveryModes
            .AnyAsync(d => d.Name == trimmedName && d.Id != request.Id);

        if (nameExists)
        {
            throw new InvalidOperationException("Tryb realizacji o tej nazwie już istnieje.");
        }

        item.Name = trimmedName;
        await Context.SaveChangesAsync();

        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.DeliveryModes
            .FirstOrDefaultAsync(deliveryMode => deliveryMode.Id == id);

        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
