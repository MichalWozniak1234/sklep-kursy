using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Infrastructure.Repositories;

public class LecturerRepository : BaseRepository, ILecturerRepository
{
    public LecturerRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<LecturerDto>> GetAllAsync()
    {
        return await Context.Lecturers
            .AsNoTracking()
            .OrderBy(lecturer => lecturer.LastName)
            .ThenBy(lecturer => lecturer.FirstName)
            .Select(lecturer => new LecturerDto
            {
                Id = lecturer.Id,
                TitlePrefix = lecturer.TitlePrefix,
                FirstName = lecturer.FirstName,
                LastName = lecturer.LastName,
                FullName = BuildLecturerFullName(
                    lecturer.TitlePrefix,
                    lecturer.FirstName,
                    lecturer.LastName)
            })
            .ToListAsync();
    }

    public async Task<LecturerDto?> GetByIdAsync(int id)
    {
        return await Context.Lecturers
            .AsNoTracking()
            .Where(lecturer => lecturer.Id == id)
            .Select(lecturer => new LecturerDto
            {
                Id = lecturer.Id,
                TitlePrefix = lecturer.TitlePrefix,
                FirstName = lecturer.FirstName,
                LastName = lecturer.LastName,
                FullName = BuildLecturerFullName(
                    lecturer.TitlePrefix,
                    lecturer.FirstName,
                    lecturer.LastName)
            })
            .FirstOrDefaultAsync();
    }

    public async Task CreateAsync(CreateLecturerRequest request)
    {
        Context.Lecturers.Add(new Data.Data.Sklep.Lecturer
        {
            TitlePrefix = request.TitlePrefix.Trim(),
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim()
        });

        await Context.SaveChangesAsync();
    }

    public async Task UpdateAsync(UpdateLecturerRequest request)
    {
        var lecturerFromDb = await Context.Lecturers
            .FirstOrDefaultAsync(lecturer => lecturer.Id == request.Id);

        if (lecturerFromDb is null)
        {
            return;
        }

        lecturerFromDb.TitlePrefix = request.TitlePrefix.Trim();
        lecturerFromDb.FirstName = request.FirstName.Trim();
        lecturerFromDb.LastName = request.LastName.Trim();

        await Context.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var lecturer = await Context.Lecturers
            .FirstOrDefaultAsync(item => item.Id == id);

        if (lecturer is null)
        {
            return;
        }

        var isAssignedToCourseDelivery = await Context.CourseDeliveries
            .AnyAsync(item =>
                item.LecturerId == id &&
                item.Course != null &&
                !item.Course.IsDeleted);

        if (isAssignedToCourseDelivery)
        {
            throw new InvalidOperationException(
                "Nie mozna usunac prowadzacego, ktory jest przypisany do form realizacji kursow.");
        }

        var isAssignedAsMainLecturer = await Context.Courses
            .AnyAsync(item =>
                item.MainLecturerId == id &&
                !item.IsDeleted);

        if (isAssignedAsMainLecturer)
        {
            throw new InvalidOperationException(
                "Nie mozna usunac prowadzacego, ktory jest przypisany jako prowadzacy glowny kursu.");
        }

        var isAssignedToMeeting = await Context.CourseMeetings
            .AnyAsync(item =>
                item.LecturerId == id &&
                item.Course != null &&
                !item.Course.IsDeleted);

        if (isAssignedToMeeting)
        {
            throw new InvalidOperationException(
                "Nie mozna usunac prowadzacego, ktory jest przypisany do harmonogramu.");
        }

        lecturer.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    private static string BuildLecturerFullName(string? titlePrefix, string? firstName, string? lastName)
    {
        return string.Join(
            " ",
            new[] { titlePrefix, firstName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!.Trim()));
    }
}
