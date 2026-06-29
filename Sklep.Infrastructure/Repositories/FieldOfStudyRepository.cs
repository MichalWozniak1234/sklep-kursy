using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.FieldOfStudies;
using Sklep.Models.Requests.FieldOfStudies;

namespace Sklep.Infrastructure.Repositories;

public class FieldOfStudyRepository : BaseRepository, IFieldOfStudyRepository
{
    public FieldOfStudyRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<FieldOfStudyDto>> GetAllAsync()
    {
        return await Context.FieldOfStudies
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new FieldOfStudyDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .ToListAsync();
    }

    public async Task<FieldOfStudyDto?> GetByIdAsync(int id)
    {
        return await Context.FieldOfStudies
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new FieldOfStudyDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<FieldOfStudyDto> CreateAsync(CreateFieldOfStudyRequest request)
    {
        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa kierunku jest wymagana.");
        }

        var nameExists = await Context.FieldOfStudies.AnyAsync(item => item.Name == trimmedName);
        if (nameExists)
        {
            throw new InvalidOperationException("Kierunek o tej nazwie już istnieje.");
        }

        var entity = new FieldOfStudy { Name = trimmedName };
        Context.FieldOfStudies.Add(entity);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(entity.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanego wpisu słownika.");
    }

    public async Task<FieldOfStudyDto?> UpdateAsync(UpdateFieldOfStudyRequest request)
    {
        var item = await Context.FieldOfStudies.FirstOrDefaultAsync(entry => entry.Id == request.Id);
        if (item is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa kierunku jest wymagana.");
        }

        var nameExists = await Context.FieldOfStudies.AnyAsync(entry => entry.Name == trimmedName && entry.Id != request.Id);
        if (nameExists)
        {
            throw new InvalidOperationException("Kierunek o tej nazwie już istnieje.");
        }

        item.Name = trimmedName;
        await Context.SaveChangesAsync();
        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.FieldOfStudies.FirstOrDefaultAsync(entry => entry.Id == id);
        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
