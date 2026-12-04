using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Lecturers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Infrastructure.Repositories;

public class LecturerRepository : BaseRepository, ILecturerRepository
{
    public LecturerRepository(SklepDbContext context) : base(context) { }

    public async Task<PagedResult<LecturerListItemDto>> GetLecturerListAsync(LecturerListQuery query)
    {
        query.Normalize();

        var filtered = ApplyLecturerListFilters(Context.Lecturers.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var pageRows = await ApplyLecturerListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(lecturer => new
            {
                lecturer.Id,
                lecturer.WorkerId,
                WorkerFirstName = lecturer.Worker != null ? lecturer.Worker.FirstName : string.Empty,
                WorkerLastName = lecturer.Worker != null ? lecturer.Worker.LastName : string.Empty,
                lecturer.LecturerTitleId,
                LecturerTitleName = lecturer.LecturerTitle != null
                    ? lecturer.LecturerTitle.Name
                    : string.Empty,
                lecturer.FirstName,
                lecturer.LastName,
                lecturer.Email,
                lecturer.PhoneNumber
            })
            .ToListAsync();

        var items = pageRows.Select(lecturer => new LecturerListItemDto
        {
            Id = lecturer.Id,
            WorkerId = lecturer.WorkerId,
            WorkerFullName = lecturer.WorkerId.HasValue
                ? BuildFullName(lecturer.WorkerFirstName, lecturer.WorkerLastName)
                : string.Empty,
            LecturerTitleId = lecturer.LecturerTitleId,
            LecturerTitleName = lecturer.LecturerTitleName,
            FirstName = lecturer.FirstName,
            LastName = lecturer.LastName,
            Email = lecturer.Email,
            PhoneNumber = lecturer.PhoneNumber,
            FullName = BuildLecturerFullName(
                lecturer.LecturerTitleName,
                lecturer.FirstName,
                lecturer.LastName)
        }).ToList();

        return PagedResult<LecturerListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<Lecturer> ApplyLecturerListFilters(
        IQueryable<Lecturer> lecturers,
        LecturerListQuery query)
    {
        if (query.LecturerTitleId is > 0)
        {
            var titleId = query.LecturerTitleId.Value;
            lecturers = lecturers.Where(lecturer => lecturer.LecturerTitleId == titleId);
        }

        var firstName = query.FirstName?.Trim() ?? string.Empty;
        if (firstName.Length > 0)
        {
            lecturers = lecturers.Where(lecturer => lecturer.FirstName.StartsWith(firstName));
        }

        var lastName = query.LastName?.Trim() ?? string.Empty;
        if (lastName.Length > 0)
        {
            lecturers = lecturers.Where(lecturer => lecturer.LastName.StartsWith(lastName));
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return lecturers;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return lecturers.Where(lecturer =>
                (lecturer.FirstName.StartsWith(firstToken) && lecturer.LastName.StartsWith(lastToken)) ||
                (lecturer.FirstName.StartsWith(lastToken) && lecturer.LastName.StartsWith(firstToken)) ||
                (lecturer.Worker != null &&
                    lecturer.Worker.FirstName.StartsWith(firstToken) &&
                    lecturer.Worker.LastName.StartsWith(lastToken)) ||
                (lecturer.Worker != null &&
                    lecturer.Worker.FirstName.StartsWith(lastToken) &&
                    lecturer.Worker.LastName.StartsWith(firstToken)) ||
                lecturer.Email.Contains(search) ||
                lecturer.PhoneNumber.Contains(search) ||
                (lecturer.LecturerTitle != null && lecturer.LecturerTitle.Name.Contains(search)));
        }

        return lecturers.Where(lecturer =>
            lecturer.LastName.StartsWith(search) ||
            lecturer.FirstName.StartsWith(search) ||
            lecturer.Email.Contains(search) ||
            lecturer.PhoneNumber.Contains(search) ||
            (lecturer.LecturerTitle != null && lecturer.LecturerTitle.Name.Contains(search)) ||
            (lecturer.Worker != null && lecturer.Worker.LastName.StartsWith(search)) ||
            (lecturer.Worker != null && lecturer.Worker.FirstName.StartsWith(search)) ||
            (lecturer.Worker != null && lecturer.Worker.ContactEmail.Contains(search)));
    }

    private static IQueryable<Lecturer> ApplyLecturerListSort(
        IQueryable<Lecturer> lecturers,
        LecturerListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "firstname" => descending
                ? lecturers.OrderByDescending(lecturer => lecturer.FirstName)
                : lecturers.OrderBy(lecturer => lecturer.FirstName),
            "lastname" => descending
                ? lecturers.OrderByDescending(lecturer => lecturer.LastName)
                : lecturers.OrderBy(lecturer => lecturer.LastName),
            "email" => descending
                ? lecturers.OrderByDescending(lecturer => lecturer.Email)
                : lecturers.OrderBy(lecturer => lecturer.Email),
            "phonenumber" => descending
                ? lecturers.OrderByDescending(lecturer => lecturer.PhoneNumber)
                : lecturers.OrderBy(lecturer => lecturer.PhoneNumber),
            "lecturertitlename" => descending
                ? lecturers.OrderByDescending(lecturer =>
                    lecturer.LecturerTitle != null ? lecturer.LecturerTitle.Name : string.Empty)
                : lecturers.OrderBy(lecturer =>
                    lecturer.LecturerTitle != null ? lecturer.LecturerTitle.Name : string.Empty),
            "fullname" => descending
                ? lecturers.OrderByDescending(lecturer => lecturer.LastName)
                    .ThenByDescending(lecturer => lecturer.FirstName)
                : lecturers.OrderBy(lecturer => lecturer.LastName).ThenBy(lecturer => lecturer.FirstName),
            "workerfullname" => descending
                ? lecturers.OrderByDescending(lecturer =>
                        lecturer.Worker != null ? lecturer.Worker.LastName : string.Empty)
                    .ThenByDescending(lecturer =>
                        lecturer.Worker != null ? lecturer.Worker.FirstName : string.Empty)
                : lecturers.OrderBy(lecturer =>
                        lecturer.Worker != null ? lecturer.Worker.LastName : string.Empty)
                    .ThenBy(lecturer =>
                        lecturer.Worker != null ? lecturer.Worker.FirstName : string.Empty),
            _ => descending
                ? lecturers.OrderByDescending(lecturer => lecturer.Id)
                : lecturers.OrderBy(lecturer => lecturer.Id)
        };
    }

    public async Task<PagedResult<LecturerPickerDto>> GetLecturerPickerListAsync(LecturerPickerListQuery query)
    {
        query.Normalize();

        var filtered = ApplyLecturerPickerFilters(Context.Lecturers.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var items = await filtered
            .OrderBy(lecturer => lecturer.LastName)
            .ThenBy(lecturer => lecturer.FirstName)
            .Skip(query.Skip)
            .Take(query.PageSize)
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

        return PagedResult<LecturerPickerDto>.Create(items, query.Page, query.PageSize, totalCount);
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

    private static IQueryable<Lecturer> ApplyLecturerPickerFilters(
        IQueryable<Lecturer> lecturers,
        LecturerPickerListQuery query)
    {
        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return lecturers;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return lecturers.Where(lecturer =>
                (lecturer.FirstName.StartsWith(firstToken) && lecturer.LastName.StartsWith(lastToken)) ||
                (lecturer.FirstName.StartsWith(lastToken) && lecturer.LastName.StartsWith(firstToken)) ||
                (lecturer.Worker != null &&
                    lecturer.Worker.FirstName.StartsWith(firstToken) &&
                    lecturer.Worker.LastName.StartsWith(lastToken)) ||
                (lecturer.Worker != null &&
                    lecturer.Worker.FirstName.StartsWith(lastToken) &&
                    lecturer.Worker.LastName.StartsWith(firstToken)) ||
                lecturer.Email.Contains(search) ||
                (lecturer.LecturerTitle != null && lecturer.LecturerTitle.Name.Contains(search)));
        }

        return lecturers.Where(lecturer =>
            lecturer.LastName.StartsWith(search) ||
            lecturer.FirstName.StartsWith(search) ||
            lecturer.Email.Contains(search) ||
            (lecturer.LecturerTitle != null && lecturer.LecturerTitle.Name.Contains(search)) ||
            (lecturer.Worker != null && lecturer.Worker.LastName.StartsWith(search)) ||
            (lecturer.Worker != null && lecturer.Worker.FirstName.StartsWith(search)));
    }

    public async Task<LecturerFormDto?> GetLecturerFormByIdAsync(int id)
    {
        return await Context.Lecturers
            .AsNoTracking()
            .Where(lecturer => lecturer.Id == id)
            .Select(lecturer => new LecturerFormDto
            {
                Id = lecturer.Id,
                WorkerId = lecturer.WorkerId,
                WorkerFullName = lecturer.Worker != null
                    ? BuildFullName(lecturer.Worker.FirstName, lecturer.Worker.LastName)
                    : string.Empty,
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
        await EnsureWorkerLinkValid(request.WorkerId, null);

        var lecturer = new Data.Data.Sklep.Lecturer
        {
            WorkerId = request.WorkerId,
            LecturerTitleId = request.LecturerTitleId,
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = request.Email.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            Biography = request.Biography.Trim()
        };

        await ApplyWorkerSync(lecturer, request.WorkerId);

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
        await EnsureWorkerLinkValid(request.WorkerId, request.Id);

        lecturerFromDb.WorkerId = request.WorkerId;
        lecturerFromDb.LecturerTitleId = request.LecturerTitleId;
        lecturerFromDb.FirstName = request.FirstName.Trim();
        lecturerFromDb.LastName = request.LastName.Trim();
        lecturerFromDb.Email = request.Email.Trim();
        lecturerFromDb.PhoneNumber = request.PhoneNumber.Trim();
        lecturerFromDb.Biography = request.Biography.Trim();

        await ApplyWorkerSync(lecturerFromDb, request.WorkerId);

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

    private async Task EnsureWorkerLinkValid(int? workerId, int? lecturerId)
    {
        if (!workerId.HasValue)
        {
            return;
        }

        var worker = await Context.Workers
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == workerId.Value && !item.IsDeleted);

        if (worker is null)
        {
            throw new InvalidOperationException("Wybrany pracownik nie istnieje.");
        }

        var isLinkedToOtherLecturer = await Context.Lecturers
            .AnyAsync(lecturer =>
                lecturer.WorkerId == workerId.Value &&
                lecturer.Id != lecturerId &&
                !lecturer.IsDeleted);

        if (isLinkedToOtherLecturer)
        {
            throw new InvalidOperationException("Ten pracownik jest juz powiazany z innym prowadzącym.");
        }
    }

    private async Task ApplyWorkerSync(Data.Data.Sklep.Lecturer lecturer, int? workerId)
    {
        if (!workerId.HasValue)
        {
            return;
        }

        var worker = await Context.Workers
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == workerId.Value && !item.IsDeleted);

        if (worker is null)
        {
            return;
        }

        lecturer.FirstName = worker.FirstName;
        lecturer.LastName = worker.LastName;
        lecturer.Email = worker.ContactEmail;
        lecturer.PhoneNumber = worker.ContactPhone;
    }

    private static string BuildLecturerFullName(string? titleName, string? firstName, string? lastName)
    {
        return string.Join(
            " ",
            new[] { titleName, firstName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!.Trim()));
    }

    private static string BuildFullName(string firstName, string lastName)
    {
        return string.Join(
            " ",
            new[] { firstName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }
}
