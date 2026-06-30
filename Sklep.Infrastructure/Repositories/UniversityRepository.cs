using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Universities;
using Sklep.Models.Requests.Universities;

namespace Sklep.Infrastructure.Repositories;

public class UniversityRepository : BaseRepository, IUniversityRepository
{
    public UniversityRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<UniversityDto>> GetAllAsync()
    {
        return await Context.Universities
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new UniversityDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .ToListAsync();
    }

    public async Task<UniversityDto?> GetByIdAsync(int id)
    {
        return await Context.Universities
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new UniversityDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<UniversityDto> CreateAsync(CreateUniversityRequest request)
    {
        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa uczelni jest wymagana.");
        }

        var nameExists = await Context.Universities.AnyAsync(item => item.Name == trimmedName);
        if (nameExists)
        {
            throw new InvalidOperationException("Uczelnia o tej nazwie już istnieje.");
        }

        var entity = new University { Name = trimmedName };
        Context.Universities.Add(entity);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(entity.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanego wpisu słownika.");
    }

    public async Task<UniversityDto?> UpdateAsync(UpdateUniversityRequest request)
    {
        var item = await Context.Universities.FirstOrDefaultAsync(entry => entry.Id == request.Id);
        if (item is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa uczelni jest wymagana.");
        }

        var nameExists = await Context.Universities.AnyAsync(entry => entry.Name == trimmedName && entry.Id != request.Id);
        if (nameExists)
        {
            throw new InvalidOperationException("Uczelnia o tej nazwie już istnieje.");
        }

        item.Name = trimmedName;
        await Context.SaveChangesAsync();
        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.Universities.FirstOrDefaultAsync(entry => entry.Id == id);
        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
