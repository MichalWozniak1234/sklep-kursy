using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.LecturerTitles;
using Sklep.Models.Requests.LecturerTitles;

namespace Sklep.Infrastructure.Repositories;

public class LecturerTitleRepository : BaseRepository, ILecturerTitleRepository
{
    public LecturerTitleRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<LecturerTitleDto>> GetAllAsync()
    {
        return await Context.LecturerTitles
            .AsNoTracking()
            .OrderBy(item => item.Name)
            .Select(item => new LecturerTitleDto
            {
                Id = item.Id,
                Name = item.Name
            })
            .ToListAsync();
    }

    public async Task<LecturerTitleDto?> GetByIdAsync(int id)
    {
        return await Context.LecturerTitles
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new LecturerTitleDto
            {
                Id = item.Id,
                Name = item.Name
            })
            .FirstOrDefaultAsync();
    }

    public async Task<LecturerTitleDto> CreateAsync(CreateLecturerTitleRequest request)
    {
        var lecturerTitle = new LecturerTitle
        {
            Name = request.Name.Trim()
        };

        Context.LecturerTitles.Add(lecturerTitle);

        await Context.SaveChangesAsync();

        return await GetByIdAsync(lecturerTitle.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanego tytulu prowadzacego.");
    }

    public async Task<LecturerTitleDto?> UpdateAsync(UpdateLecturerTitleRequest request)
    {
        var item = await Context.LecturerTitles
            .FirstOrDefaultAsync(lecturerTitle => lecturerTitle.Id == request.Id);

        if (item is null)
        {
            return null;
        }

        item.Name = request.Name.Trim();
        await Context.SaveChangesAsync();

        return await GetByIdAsync(item.Id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await Context.LecturerTitles
            .Include(lecturerTitle => lecturerTitle.Lecturers)
            .FirstOrDefaultAsync(lecturerTitle => lecturerTitle.Id == id);

        if (item is null)
        {
            return;
        }

        if (item.Lecturers.Any(lecturer => !lecturer.IsDeleted))
        {
            throw new InvalidOperationException(
                "Nie mozna usunac tytulu przypisanego do prowadzacych.");
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }
}
