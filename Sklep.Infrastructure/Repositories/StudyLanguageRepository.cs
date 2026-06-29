using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.StudyLanguages;
using Sklep.Models.Requests.StudyLanguages;

namespace Sklep.Infrastructure.Repositories;

public class StudyLanguageRepository : BaseRepository, IStudyLanguageRepository
{
    public StudyLanguageRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<StudyLanguageDto>> GetAllAsync()
    {
        return await Context.StudyLanguages
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new StudyLanguageDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .ToListAsync();
    }

    public async Task<StudyLanguageDto?> GetByIdAsync(int id)
    {
        return await Context.StudyLanguages
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new StudyLanguageDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<StudyLanguageDto> CreateAsync(CreateStudyLanguageRequest request)
    {
        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa języka jest wymagana.");
        }

        var nameExists = await Context.StudyLanguages.AnyAsync(item => item.Name == trimmedName);
        if (nameExists)
        {
            throw new InvalidOperationException("Język o tej nazwie już istnieje.");
        }

        var entity = new StudyLanguage { Name = trimmedName };
        Context.StudyLanguages.Add(entity);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(entity.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanego wpisu słownika.");
    }

    public async Task<StudyLanguageDto?> UpdateAsync(UpdateStudyLanguageRequest request)
    {
        var item = await Context.StudyLanguages.FirstOrDefaultAsync(entry => entry.Id == request.Id);
        if (item is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa języka jest wymagana.");
        }

        var nameExists = await Context.StudyLanguages.AnyAsync(entry => entry.Name == trimmedName && entry.Id != request.Id);
        if (nameExists)
        {
            throw new InvalidOperationException("Język o tej nazwie już istnieje.");
        }

        item.Name = trimmedName;
        await Context.SaveChangesAsync();
        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.StudyLanguages.FirstOrDefaultAsync(entry => entry.Id == id);
        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
