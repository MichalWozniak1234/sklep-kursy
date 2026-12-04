using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Students;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Students;

namespace Sklep.Infrastructure.Repositories;

public class StudentRepository : BaseRepository, IStudentRepository
{
    private readonly UserManager<User> _userManager;

    public StudentRepository(SklepDbContext context, UserManager<User> userManager)
        : base(context)
    {
        _userManager = userManager;
    }

    public async Task<PagedResult<StudentListItemDto>> GetStudentListAsync(StudentListQuery query)
    {
        query.Normalize();

        var filtered = ApplyStudentListFilters(Context.StudentProfiles.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var pageRows = await ApplyStudentListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(student => new StudentProjection
            {
                Id = student.Id,
                UserId = student.UserId,
                UserName = student.User == null ? string.Empty : student.User.UserName ?? string.Empty,
                Email = student.User == null ? student.ContactEmail : student.User.Email ?? student.ContactEmail,
                IsUserActive = student.User != null && student.User.IsActive,
                IsEmailConfirmed = student.User != null && student.User.EmailConfirmed,
                StudentNumber = student.StudentNumber,
                FirstName = student.FirstName,
                MiddleName = student.MiddleName,
                LastName = student.LastName,
                StudyMode = student.StudyMode,
                Status = student.Status,
                CurrentSemesterNumber = student.CurrentSemesterNumber
            })
            .ToListAsync();

        var items = pageRows.Select(MapStudentListItemDto).ToList();
        return PagedResult<StudentListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<StudentProfile> ApplyStudentListFilters(
        IQueryable<StudentProfile> students,
        StudentListQuery query)
    {
        if (query.StudyMode is int studyMode && Enum.IsDefined(typeof(StudyMode), studyMode))
        {
            students = students.Where(student => student.StudyMode == (StudyMode)studyMode);
        }

        if (query.Status is int status && Enum.IsDefined(typeof(StudentStatus), status))
        {
            students = students.Where(student => student.Status == (StudentStatus)status);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return students;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return students.Where(student =>
                (student.FirstName.StartsWith(firstToken) && student.LastName.StartsWith(lastToken)) ||
                (student.FirstName.StartsWith(lastToken) && student.LastName.StartsWith(firstToken)) ||
                student.StudentNumber.Contains(search) ||
                student.ContactEmail.Contains(search) ||
                (student.User != null && student.User.Email != null && student.User.Email.Contains(search)) ||
                (student.User != null && student.User.UserName != null && student.User.UserName.StartsWith(search)));
        }

        return students.Where(student =>
            student.LastName.StartsWith(search) ||
            student.FirstName.StartsWith(search) ||
            student.StudentNumber.Contains(search) ||
            student.ContactEmail.Contains(search) ||
            (student.User != null && student.User.Email != null && student.User.Email.Contains(search)) ||
            (student.User != null && student.User.UserName != null && student.User.UserName.StartsWith(search)));
    }

    private static IQueryable<StudentProfile> ApplyStudentListSort(
        IQueryable<StudentProfile> students,
        StudentListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "studentnumber" => descending
                ? students.OrderByDescending(student => student.StudentNumber)
                : students.OrderBy(student => student.StudentNumber),
            "fullname" => descending
                ? students.OrderByDescending(student => student.LastName).ThenByDescending(student => student.FirstName)
                : students.OrderBy(student => student.LastName).ThenBy(student => student.FirstName),
            "email" => descending
                ? students.OrderByDescending(student =>
                    student.User != null && student.User.Email != null ? student.User.Email : student.ContactEmail)
                : students.OrderBy(student =>
                    student.User != null && student.User.Email != null ? student.User.Email : student.ContactEmail),
            "studymodelabel" => descending
                ? students.OrderByDescending(student => student.StudyMode)
                : students.OrderBy(student => student.StudyMode),
            "statuslabel" => descending
                ? students.OrderByDescending(student => student.Status)
                : students.OrderBy(student => student.Status),
            "currentsemesternumber" => descending
                ? students.OrderByDescending(student => student.CurrentSemesterNumber)
                : students.OrderBy(student => student.CurrentSemesterNumber),
            _ => descending
                ? students.OrderByDescending(student => student.Id)
                : students.OrderBy(student => student.Id)
        };
    }

    public async Task<PagedResult<StudentPickerDto>> GetStudentPickerItemsAsync(StudentPickerListQuery query)
    {
        query.Normalize();

        var search = query.Search?.Trim() ?? string.Empty;
        var hasSearch = search.Length >= 3;
        var excludeStudyPlanId = query.ExcludeStudyPlanId is int studyPlanId && studyPlanId > 0
            ? studyPlanId
            : 0;

        var students = ApplyStudentPickerSearch(Context.StudentProfiles.AsNoTracking(), search);
        if (excludeStudyPlanId > 0)
        {
            students = students.Where(student =>
                !student.StudentStudyPlans.Any(assignment => assignment.StudyPlanId == excludeStudyPlanId));
        }

        var totalCount = hasSearch
            ? await students.CountAsync()
            : excludeStudyPlanId > 0
                ? Math.Max(
                    0,
                    await GetStudentProfileRowCountAsync() -
                    await Context.StudentStudyPlans
                        .AsNoTracking()
                        .CountAsync(assignment => assignment.StudyPlanId == excludeStudyPlanId))
                : await GetStudentProfileRowCountAsync();

        var pageRows = await students
            .OrderBy(student => student.LastName)
            .ThenBy(student => student.FirstName)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(student => new StudentProjection
            {
                Id = student.Id,
                UserId = student.UserId,
                Email = student.User == null ? student.ContactEmail : student.User.Email ?? student.ContactEmail,
                StudentNumber = student.StudentNumber,
                FirstName = student.FirstName,
                MiddleName = student.MiddleName,
                LastName = student.LastName,
                StudyMode = student.StudyMode,
                CurrentSemesterNumber = student.CurrentSemesterNumber
            })
            .ToListAsync();

        var items = pageRows.Select(student => new StudentPickerDto
        {
            Id = student.Id,
            UserId = student.UserId,
            StudentNumber = student.StudentNumber,
            FullName = BuildFullName(student.FirstName, student.MiddleName, student.LastName),
            Email = student.Email,
            StudyMode = (int)student.StudyMode,
            StudyModeLabel = GetStudyModeLabel(student.StudyMode),
            CurrentSemesterNumber = student.CurrentSemesterNumber
        }).ToList();

        return PagedResult<StudentPickerDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<StudentProfile> ApplyStudentPickerSearch(
        IQueryable<StudentProfile> students,
        string search)
    {
        if (search.Length < 3)
        {
            return students;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return students.Where(student =>
                (student.FirstName.StartsWith(firstToken) && student.LastName.StartsWith(lastToken)) ||
                (student.FirstName.StartsWith(lastToken) && student.LastName.StartsWith(firstToken)) ||
                student.StudentNumber.Contains(search) ||
                student.ContactEmail.Contains(search) ||
                (student.User != null && student.User.Email != null && student.User.Email.Contains(search)));
        }

        return students.Where(student =>
            student.LastName.StartsWith(search) ||
            student.FirstName.StartsWith(search) ||
            student.StudentNumber.Contains(search) ||
            student.ContactEmail.Contains(search) ||
            (student.User != null && student.User.Email != null && student.User.Email.Contains(search)));
    }

    private async Task<int> GetStudentProfileRowCountAsync()
    {
        var counts = await Context.Database
            .SqlQueryRaw<int>(
                """
                SELECT CAST(SUM(ps.row_count) AS int) AS [Value]
                FROM sys.dm_db_partition_stats AS ps
                WHERE ps.object_id = OBJECT_ID(N'dbo.StudentProfiles')
                  AND ps.index_id IN (0, 1)
                """)
            .ToListAsync();

        return counts.Count > 0 ? counts[0] : 0;
    }

    public async Task<StudentFormDto?> GetStudentFormByIdAsync(int id)
    {
        var student = await Context.StudentProfiles
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new StudentProjection
            {
                Id = item.Id,
                UserId = item.UserId,
                UserName = item.User == null ? string.Empty : item.User.UserName ?? string.Empty,
                Email = item.User == null ? item.ContactEmail : item.User.Email ?? item.ContactEmail,
                IsUserActive = item.User != null && item.User.IsActive,
                IsEmailConfirmed = item.User != null && item.User.EmailConfirmed,
                StudentNumber = item.StudentNumber,
                FirstName = item.FirstName,
                MiddleName = item.MiddleName,
                LastName = item.LastName,
                Pesel = item.Pesel,
                BirthDate = item.BirthDate,
                ContactPhoneNumber = item.ContactPhoneNumber,
                ContactEmail = item.ContactEmail,
                InstitutionalEmail = item.InstitutionalEmail,
                StudyMode = item.StudyMode,
                Status = item.Status,
                CurrentSemesterNumber = item.CurrentSemesterNumber,
                Notes = item.Notes
            })
            .FirstOrDefaultAsync();

        return student is null ? null : await MapStudentFormDtoAsync(student);
    }

    private async Task<StudentFormDto> MapStudentFormDtoAsync(StudentProjection student)
    {
        var primaryAssignment = await Context.StudentStudyPlans
            .AsNoTracking()
            .Where(assignment => assignment.StudentProfileId == student.Id && assignment.IsPrimary)
            .Select(assignment => new
            {
                assignment.StudyPlanId,
                PlanName = assignment.StudyPlan != null ? assignment.StudyPlan.Name : string.Empty
            })
            .FirstOrDefaultAsync();

        var dto = MapStudentFormDto(student);
        dto.PrimaryStudyPlanId = primaryAssignment?.StudyPlanId;
        dto.PrimaryStudyPlanName = primaryAssignment?.PlanName ?? string.Empty;
        return dto;
    }

    public async Task<StudentFormDto> CreateStudentAsync(CreateStudentRequest request)
    {
        var studentNumber = NormalizeRequired(request.StudentNumber, "Numer albumu jest wymagany.");
        var firstName = NormalizeRequired(request.FirstName, "Imie jest wymagane.");
        var lastName = NormalizeRequired(request.LastName, "Nazwisko jest wymagane.");
        var studyMode = GetValidatedStudyMode(request.StudyMode);
        var status = GetValidatedStatus(request.Status);

        await EnsureStudentNumberIsUnique(studentNumber);

        var user = string.IsNullOrWhiteSpace(request.UserId)
            ? await CreateUserForStudent(request)
            : await GetExistingUserForStudent(request.UserId);

        var hasStudentProfile = await Context.StudentProfiles
            .IgnoreQueryFilters()
            .AnyAsync(profile => profile.UserId == user.Id && !profile.IsDeleted);
        if (hasStudentProfile)
        {
            throw new InvalidOperationException("Wybrane konto ma juz profil studenta.");
        }

        if (await _userManager.IsInRoleAsync(user, RoleNames.Student))
        {
            throw new InvalidOperationException("Wybrane konto ma juz role studenta.");
        }

        await EnsureUserCanBeStudent(user);
        await EnsureStudentRole(user);

        var student = new StudentProfile
        {
            UserId = user.Id,
            StudentNumber = studentNumber,
            FirstName = firstName,
            MiddleName = request.MiddleName.Trim(),
            LastName = lastName,
            Pesel = request.Pesel.Trim(),
            BirthDate = request.BirthDate,
            ContactPhoneNumber = request.ContactPhoneNumber.Trim(),
            ContactEmail = string.IsNullOrWhiteSpace(request.ContactEmail)
                ? user.Email ?? string.Empty
                : request.ContactEmail.Trim(),
            InstitutionalEmail = user.Email ?? string.Empty,
            StudyMode = studyMode,
            Status = status,
            CurrentSemesterNumber = Math.Max(request.CurrentSemesterNumber, 1),
            Notes = request.Notes.Trim()
        };

        Context.StudentProfiles.Add(student);
        await Context.SaveChangesAsync();

        return await GetStudentFormByIdAsync(student.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego studenta.");
    }

    public async Task<StudentFormDto?> UpdateStudentAsync(UpdateStudentRequest request)
    {
        var student = await Context.StudentProfiles
            .Include(item => item.User)
            .FirstOrDefaultAsync(item => item.Id == request.Id);
        if (student is null)
        {
            return null;
        }

        var studentNumber = NormalizeRequired(request.StudentNumber, "Numer albumu jest wymagany.");
        var firstName = NormalizeRequired(request.FirstName, "Imie jest wymagane.");
        var lastName = NormalizeRequired(request.LastName, "Nazwisko jest wymagane.");
        var studyMode = GetValidatedStudyMode(request.StudyMode);
        var status = GetValidatedStatus(request.Status);

        await EnsureStudentNumberIsUnique(studentNumber, request.Id);

        if (student.User is null)
        {
            throw new InvalidOperationException("Student nie ma powiazanego konta uzytkownika.");
        }

        await EnsureUserCanBeStudent(student.User);

        student.User.EmailConfirmed = request.IsEmailConfirmed;
        student.User.IsActive = request.IsUserActive;
        ThrowIfFailed(await _userManager.UpdateAsync(student.User));
        await EnsureStudentRole(student.User);

        student.StudentNumber = studentNumber;
        student.FirstName = firstName;
        student.MiddleName = request.MiddleName.Trim();
        student.LastName = lastName;
        student.Pesel = request.Pesel.Trim();
        student.BirthDate = request.BirthDate;
        student.ContactPhoneNumber = request.ContactPhoneNumber.Trim();
        student.ContactEmail = string.IsNullOrWhiteSpace(request.ContactEmail)
            ? student.User.Email ?? string.Empty
            : request.ContactEmail.Trim();
        student.InstitutionalEmail = student.User.Email ?? string.Empty;
        student.StudyMode = studyMode;
        student.Status = status;
        student.CurrentSemesterNumber = Math.Max(request.CurrentSemesterNumber, 1);
        student.Notes = request.Notes.Trim();

        await ApplyPrimaryStudyPlanAsync(student.Id, request.PrimaryStudyPlanId);
        await Context.SaveChangesAsync();
        return await GetStudentFormByIdAsync(student.Id);
    }

    private async Task ApplyPrimaryStudyPlanAsync(int studentProfileId, int? primaryStudyPlanId)
    {
        var assignments = await Context.StudentStudyPlans
            .Where(assignment => assignment.StudentProfileId == studentProfileId)
            .ToListAsync();

        foreach (var assignment in assignments)
        {
            assignment.IsPrimary = primaryStudyPlanId.HasValue && assignment.StudyPlanId == primaryStudyPlanId.Value;
        }

        if (!primaryStudyPlanId.HasValue)
        {
            return;
        }

        var existing = assignments.FirstOrDefault(assignment => assignment.StudyPlanId == primaryStudyPlanId.Value);
        if (existing is not null)
        {
            existing.IsPrimary = true;
            existing.IsDeleted = false;
            return;
        }

        Context.StudentStudyPlans.Add(new StudentStudyPlan
        {
            StudentProfileId = studentProfileId,
            StudyPlanId = primaryStudyPlanId.Value,
            IsPrimary = true,
            Source = StudentStudyPlanSource.Manual,
            AssignedAt = DateTime.UtcNow
        });
    }

    public async Task<bool> IsActivePortalStudentAccountAsync(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return false;
        }

        var hasOwnActiveProfile = await Context.StudentProfiles
            .AsNoTracking()
            .AnyAsync(profile =>
                !profile.IsDeleted &&
                profile.UserId == userId);

        if (hasOwnActiveProfile)
        {
            return true;
        }

        var user = await Context.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == userId && !item.IsDeleted);

        if (user is null)
        {
            return false;
        }

        return await _userManager.IsInRoleAsync(user, RoleNames.Student);
    }

    public async Task<bool> DeleteStudentAsync(int id)
    {
        var student = await Context.StudentProfiles
            .Include(item => item.StudentGroupMembers)
            .Include(item => item.CourseGroupMembers)
            .FirstOrDefaultAsync(item => item.Id == id);
        if (student is null)
        {
            return false;
        }

        student.IsDeleted = true;
        student.Status = StudentStatus.Inactive;

        foreach (var member in student.StudentGroupMembers.Where(member => !member.IsDeleted))
        {
            member.IsActive = false;
            member.LeftAt ??= DateTime.UtcNow;
            member.IsDeleted = true;
        }

        foreach (var member in student.CourseGroupMembers.Where(member => !member.IsDeleted))
        {
            member.IsActive = false;
            member.IsDeleted = true;
        }

        await Context.SaveChangesAsync();
        return true;
    }

    private async Task<User> CreateUserForStudent(CreateStudentRequest request)
    {
        var email = NormalizeRequired(request.Email, "E-mail jest wymagany.");
        var userName = email;
        if (string.IsNullOrWhiteSpace(request.Password))
        {
            throw new ArgumentException("Haslo jest wymagane przy tworzeniu nowego konta studenta.");
        }

        var user = new User
        {
            Id = Guid.NewGuid().ToString(),
            UserName = userName,
            Email = email,
            EmailConfirmed = request.IsEmailConfirmed,
            IsActive = request.IsUserActive
        };

        ThrowIfFailed(await _userManager.CreateAsync(user, request.Password));
        return user;
    }

    private async Task<User> GetExistingUserForStudent(string userId)
    {
        var user = await Context.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == userId.Trim());
        if (user is null || user.IsDeleted)
        {
            throw new InvalidOperationException("Wybrane konto uzytkownika nie istnieje.");
        }

        return user;
    }

    private async Task EnsureUserCanBeStudent(User user)
    {
        var roles = await _userManager.GetRolesAsync(user);
        var forbiddenRoles = roles
            .Where(role => role == RoleNames.Admin ||
                           role == RoleNames.Employee ||
                           role == RoleNames.Customer)
            .ToList();

        if (forbiddenRoles.Count > 0)
        {
            throw new InvalidOperationException(
                $"Konto z rola {string.Join(", ", forbiddenRoles)} nie moze byc profilem studenta.");
        }
    }

    private async Task EnsureStudentRole(User user)
    {
        if (!await _userManager.IsInRoleAsync(user, RoleNames.Student))
        {
            ThrowIfFailed(await _userManager.AddToRoleAsync(user, RoleNames.Student));
        }
    }

    private async Task EnsureStudentNumberIsUnique(string studentNumber, int? excludedStudentId = null)
    {
        var exists = await Context.StudentProfiles
            .AnyAsync(student => student.StudentNumber == studentNumber &&
                                 (!excludedStudentId.HasValue || student.Id != excludedStudentId.Value));
        if (exists)
        {
            throw new InvalidOperationException("Student z takim numerem albumu juz istnieje.");
        }
    }

    private static string NormalizeRequired(string value, string message)
    {
        var normalized = value.Trim();
        if (string.IsNullOrWhiteSpace(normalized))
        {
            throw new ArgumentException(message);
        }

        return normalized;
    }

    private static StudyMode GetValidatedStudyMode(int value)
    {
        if (!Enum.IsDefined(typeof(StudyMode), value))
        {
            throw new ArgumentException("Wybrany tryb studiow jest nieprawidlowy.");
        }

        return (StudyMode)value;
    }

    private static StudentStatus GetValidatedStatus(int value)
    {
        if (!Enum.IsDefined(typeof(StudentStatus), value))
        {
            throw new ArgumentException("Wybrany status studenta jest nieprawidlowy.");
        }

        return (StudentStatus)value;
    }

    private static void ThrowIfFailed(IdentityResult result)
    {
        if (result.Succeeded)
        {
            return;
        }

        var message = string.Join(" ", result.Errors.Select(error => error.Description));
        throw new InvalidOperationException(message);
    }

    private static StudentListItemDto MapStudentListItemDto(StudentProjection student)
    {
        return new StudentListItemDto
        {
            Id = student.Id,
            UserId = student.UserId,
            StudentNumber = student.StudentNumber,
            FullName = BuildFullName(student.FirstName, student.MiddleName, student.LastName),
            Email = student.Email,
            StudyMode = (int)student.StudyMode,
            StudyModeLabel = GetStudyModeLabel(student.StudyMode),
            Status = (int)student.Status,
            StatusLabel = GetStatusLabel(student.Status),
            CurrentSemesterNumber = student.CurrentSemesterNumber,
            IsUserActive = student.IsUserActive,
            IsEmailConfirmed = student.IsEmailConfirmed
        };
    }

    private static StudentFormDto MapStudentFormDto(StudentProjection student)
    {
        return new StudentFormDto
        {
            Id = student.Id,
            UserId = student.UserId,
            UserName = student.UserName,
            Email = student.Email,
            IsUserActive = student.IsUserActive,
            IsEmailConfirmed = student.IsEmailConfirmed,
            StudentNumber = student.StudentNumber,
            FirstName = student.FirstName,
            MiddleName = student.MiddleName,
            LastName = student.LastName,
            FullName = BuildFullName(student.FirstName, student.MiddleName, student.LastName),
            Pesel = student.Pesel,
            BirthDate = student.BirthDate,
            ContactPhoneNumber = student.ContactPhoneNumber,
            ContactEmail = student.ContactEmail,
            InstitutionalEmail = student.InstitutionalEmail,
            StudyMode = (int)student.StudyMode,
            StudyModeLabel = GetStudyModeLabel(student.StudyMode),
            Status = (int)student.Status,
            StatusLabel = GetStatusLabel(student.Status),
            CurrentSemesterNumber = student.CurrentSemesterNumber,
            Notes = student.Notes
        };
    }

    private static string BuildFullName(string firstName, string middleName, string lastName)
    {
        return string.Join(
            " ",
            new[] { firstName, middleName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }

    private static string GetStudyModeLabel(StudyMode studyMode)
    {
        return studyMode switch
        {
            StudyMode.Stationary => "Stacjonarnie",
            StudyMode.Online => "Online",
            _ => "Nieznany"
        };
    }

    private static string GetStatusLabel(StudentStatus status)
    {
        return status switch
        {
            StudentStatus.Active => "Aktywny",
            StudentStatus.Inactive => "Nieaktywny",
            StudentStatus.Suspended => "Zawieszony",
            StudentStatus.Graduated => "Absolwent",
            StudentStatus.Resigned => "Rezygnacja",
            _ => "Nieznany"
        };
    }

    private sealed class StudentProjection
    {
        public int Id { get; set; }
        public string UserId { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public bool IsUserActive { get; set; }
        public bool IsEmailConfirmed { get; set; }
        public string StudentNumber { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string MiddleName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Pesel { get; set; } = string.Empty;
        public DateOnly? BirthDate { get; set; }
        public string ContactPhoneNumber { get; set; } = string.Empty;
        public string ContactEmail { get; set; } = string.Empty;
        public string InstitutionalEmail { get; set; } = string.Empty;
        public StudyMode StudyMode { get; set; }
        public StudentStatus Status { get; set; }
        public int CurrentSemesterNumber { get; set; }
        public string Notes { get; set; } = string.Empty;
    }
}
