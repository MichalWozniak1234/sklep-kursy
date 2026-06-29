using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Faculties;
using Sklep.Models.Requests.Faculties;

namespace Sklep.Infrastructure.Repositories;

public class FacultyRepository : BaseRepository, IFacultyRepository
{
    public FacultyRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<FacultyDto>> GetAllAsync()
    {
        return await Context.Faculties
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new FacultyDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .ToListAsync();
    }

    public async Task<FacultyDto?> GetByIdAsync(int id)
    {
        return await Context.Faculties
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new FacultyDto
            {
                Id = item.Id,
                Name = item.Name,
            })
            .FirstOrDefaultAsync();
    }

    public async Task<FacultyDto> CreateAsync(CreateFacultyRequest request)
    {
        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa wydziału jest wymagana.");
        }

        var nameExists = await Context.Faculties.AnyAsync(item => item.Name == trimmedName);
        if (nameExists)
        {
            throw new InvalidOperationException("Wydział o tej nazwie już istnieje.");
        }

        var entity = new Faculty { Name = trimmedName };
        Context.Faculties.Add(entity);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(entity.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanego wpisu słownika.");
    }

    public async Task<FacultyDto?> UpdateAsync(UpdateFacultyRequest request)
    {
        var item = await Context.Faculties.FirstOrDefaultAsync(entry => entry.Id == request.Id);
        if (item is null)
        {
            return null;
        }

        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            throw new InvalidOperationException("Nazwa wydziału jest wymagana.");
        }

        var nameExists = await Context.Faculties.AnyAsync(entry => entry.Name == trimmedName && entry.Id != request.Id);
        if (nameExists)
        {
            throw new InvalidOperationException("Wydział o tej nazwie już istnieje.");
        }

        item.Name = trimmedName;
        await Context.SaveChangesAsync();
        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.Faculties.FirstOrDefaultAsync(entry => entry.Id == id);
        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
