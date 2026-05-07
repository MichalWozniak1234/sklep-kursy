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

    public async Task<IList<LecturerListItemDto>> GetLecturerListAsync()
    {
        return await Context.Lecturers
            .AsNoTracking()
            .Select(lecturer => new LecturerListItemDto
            {
                Id = lecturer.Id,
                LecturerTitleId = lecturer.LecturerTitleId,
                LecturerTitleName = lecturer.LecturerTitle != null
                    ? lecturer.LecturerTitle.Name
                    : string.Empty,
                FirstName = lecturer.FirstName,
                LastName = lecturer.LastName,
                Email = lecturer.Email,
                PhoneNumber = lecturer.PhoneNumber,
                FullName = BuildLecturerFullName(
                    lecturer.LecturerTitle != null ? lecturer.LecturerTitle.Name : string.Empty,
                    lecturer.FirstName,
                    lecturer.LastName)
            })
            .ToListAsync();
    }

    public async Task<IList<LecturerPickerDto>> GetLecturerPickerItemsAsync()
    {
        return await Context.Lecturers
            .AsNoTracking()
            .OrderBy(lecturer => lecturer.LastName)
            .ThenBy(lecturer => lecturer.FirstName)
            .Select(lecturer => new LecturerPickerDto
            {
                Id = lecturer.Id,
                LecturerTitleName = lecturer.LecturerTitle != null
                    ? lecturer.LecturerTitle.Name
                    : string.Empty,
                FullName = BuildLecturerFullName(
                    lecturer.LecturerTitle != null ? lecturer.LecturerTitle.Name : string.Empty,
                    lecturer.FirstName,
                    lecturer.LastName)
            })
            .ToListAsync();
    }

    public async Task<LecturerFormDto?> GetLecturerFormByIdAsync(int id)
    {
        return await Context.Lecturers
            .AsNoTracking()
            .Where(lecturer => lecturer.Id == id)
            .Select(lecturer => new LecturerFormDto
            {
                Id = lecturer.Id,
                LecturerTitleId = lecturer.LecturerTitleId,
                LecturerTitleName = lecturer.LecturerTitle != null
                    ? lecturer.LecturerTitle.Name
                    : string.Empty,
                FirstName = lecturer.FirstName,
                LastName = lecturer.LastName,
                Email = lecturer.Email,
                PhoneNumber = lecturer.PhoneNumber,
                Biography = lecturer.Biography,
                FullName = BuildLecturerFullName(
                    lecturer.LecturerTitle != null ? lecturer.LecturerTitle.Name : string.Empty,
                    lecturer.FirstName,
                    lecturer.LastName)
            })
            .FirstOrDefaultAsync();
    }

    public async Task<LecturerFormDto> CreateLecturerAsync(CreateLecturerRequest request)
    {
        await EnsureLecturerTitleExists(request.LecturerTitleId);

        var lecturer = new Data.Data.Sklep.Lecturer
        {
            LecturerTitleId = request.LecturerTitleId,
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = request.Email.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            Biography = request.Biography.Trim()
        };

        Context.Lecturers.Add(lecturer);
        await Context.SaveChangesAsync();

        return await GetLecturerFormByIdAsync(lecturer.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego prowadzacego.");
    }

    public async Task<LecturerFormDto?> UpdateLecturerAsync(UpdateLecturerRequest request)
    {
        var lecturerFromDb = await Context.Lecturers
            .FirstOrDefaultAsync(lecturer => lecturer.Id == request.Id);

        if (lecturerFromDb is null)
        {
            return null;
        }

        await EnsureLecturerTitleExists(request.LecturerTitleId);

        lecturerFromDb.LecturerTitleId = request.LecturerTitleId;
        lecturerFromDb.FirstName = request.FirstName.Trim();
        lecturerFromDb.LastName = request.LastName.Trim();
        lecturerFromDb.Email = request.Email.Trim();
        lecturerFromDb.PhoneNumber = request.PhoneNumber.Trim();
        lecturerFromDb.Biography = request.Biography.Trim();

        await Context.SaveChangesAsync();

        return await GetLecturerFormByIdAsync(lecturerFromDb.Id);
    }

    public async Task DeleteLecturerAsync(int id)
    {
        var lecturer = await Context.Lecturers
            .FirstOrDefaultAsync(item => item.Id == id);

        if (lecturer is null)
        {
            return;
        }

        var isAssignedToCourseDelivery = await Context.CourseDeliveryLecturers
            .AnyAsync(item =>
                item.LecturerId == id &&
                item.CourseDelivery != null &&
                item.CourseDelivery.Course != null &&
                !item.CourseDelivery.Course.IsDeleted);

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

    private async Task EnsureLecturerTitleExists(int? lecturerTitleId)
    {
        if (!lecturerTitleId.HasValue || lecturerTitleId.Value <= 0)
        {
            return;
        }

        var titleExists = await Context.LecturerTitles
            .AnyAsync(item => item.Id == lecturerTitleId.Value && !item.IsDeleted);

        if (!titleExists)
        {
            throw new InvalidOperationException("Wybrany tytul prowadzacego nie istnieje.");
        }
    }

    // private static LecturerDto MapLecturerDto(Lecturer lecturer)
    // {
    //     return new LecturerDto
    //     {
    //         Id = lecturer.Id,
    //         LecturerTitleId = lecturer.LecturerTitleId,
    //         LecturerTitleName = lecturer.LecturerTitle?.Name ?? string.Empty,
    //         FirstName = lecturer.FirstName,
    //         LastName = lecturer.LastName,
    //         Email = lecturer.Email,
    //         PhoneNumber = lecturer.PhoneNumber,
    //         Biography = lecturer.Biography,
    //         FullName = BuildLecturerFullName(
    //             lecturer.LecturerTitle?.Name,
    //             lecturer.FirstName,
    //             lecturer.LastName)
    //     };
    // }

    private static string BuildLecturerFullName(string? titleName, string? firstName, string? lastName)
    {
        return string.Join(
            " ",
            new[] { titleName, firstName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!.Trim()));
    }
}
