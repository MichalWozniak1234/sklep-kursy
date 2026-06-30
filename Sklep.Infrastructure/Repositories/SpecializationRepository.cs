using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Specializations;
using Sklep.Models.Requests.Specializations;

namespace Sklep.Infrastructure.Repositories;

public class SpecializationRepository : BaseRepository, ISpecializationRepository
{
    public SpecializationRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<SpecializationDto>> GetAllAsync()
    {
        return await Context.Specializations
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new SpecializationDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .ToListAsync();
    }

    public async Task<SpecializationDto?> GetByIdAsync(int id)
    {
        return await Context.Specializations
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new SpecializationDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<SpecializationDto> CreateAsync(CreateSpecializationRequest request)
    {
        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa specjalności jest wymagana.");
        }

        var nameExists = await Context.Specializations.AnyAsync(item => item.Name == trimmedName);
        if (nameExists)
        {
            throw new InvalidOperationException("Specjalność o tej nazwie już istnieje.");
        }

        var entity = new Specialization { Name = trimmedName };
        Context.Specializations.Add(entity);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(entity.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanego wpisu słownika.");
    }

    public async Task<SpecializationDto?> UpdateAsync(UpdateSpecializationRequest request)
    {
        var item = await Context.Specializations.FirstOrDefaultAsync(entry => entry.Id == request.Id);
        if (item is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa specjalności jest wymagana.");
        }

        var nameExists = await Context.Specializations.AnyAsync(entry => entry.Name == trimmedName && entry.Id != request.Id);
        if (nameExists)
        {
            throw new InvalidOperationException("Specjalność o tej nazwie już istnieje.");
        }

        item.Name = trimmedName;
        await Context.SaveChangesAsync();
        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.Specializations.FirstOrDefaultAsync(entry => entry.Id == id);
        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
