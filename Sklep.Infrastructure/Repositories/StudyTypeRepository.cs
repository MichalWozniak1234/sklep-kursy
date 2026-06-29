using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.StudyTypes;
using Sklep.Models.Requests.StudyTypes;

namespace Sklep.Infrastructure.Repositories;

public class StudyTypeRepository : BaseRepository, IStudyTypeRepository
{
    public StudyTypeRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<StudyTypeDto>> GetAllAsync()
    {
        return await Context.StudyTypes
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new StudyTypeDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .ToListAsync();
    }

    public async Task<StudyTypeDto?> GetByIdAsync(int id)
    {
        return await Context.StudyTypes
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new StudyTypeDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<StudyTypeDto> CreateAsync(CreateStudyTypeRequest request)
    {
        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa rodzaju studiów jest wymagana.");
        }

        var nameExists = await Context.StudyTypes.AnyAsync(item => item.Name == trimmedName);
        if (nameExists)
        {
            throw new InvalidOperationException("Rodzaj studiów o tej nazwie już istnieje.");
        }

        var entity = new StudyType { Name = trimmedName };
        Context.StudyTypes.Add(entity);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(entity.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanego wpisu słownika.");
    }

    public async Task<StudyTypeDto?> UpdateAsync(UpdateStudyTypeRequest request)
    {
        var item = await Context.StudyTypes.FirstOrDefaultAsync(entry => entry.Id == request.Id);
        if (item is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa rodzaju studiów jest wymagana.");
        }

        var nameExists = await Context.StudyTypes.AnyAsync(entry => entry.Name == trimmedName && entry.Id != request.Id);
        if (nameExists)
        {
            throw new InvalidOperationException("Rodzaj studiów o tej nazwie już istnieje.");
        }

        item.Name = trimmedName;
        await Context.SaveChangesAsync();
        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.StudyTypes.FirstOrDefaultAsync(entry => entry.Id == id);
        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
