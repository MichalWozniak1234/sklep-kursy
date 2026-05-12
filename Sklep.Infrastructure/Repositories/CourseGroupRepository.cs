using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.CourseGroups;
using Sklep.Models.Requests.CourseGroups;

namespace Sklep.Infrastructure.Repositories;

public class CourseGroupRepository : BaseRepository, ICourseGroupRepository
{
    public CourseGroupRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<CourseGroupListItemDto>> GetCourseGroupListAsync(int? courseId = null)
    {
        return await Context.CourseGroups
            .AsNoTracking()
            .Where(group => !courseId.HasValue || group.CourseId == courseId.Value)
            .OrderBy(group => group.Course!.Code)
            .ThenBy(group => group.Name)
            .Select(group => new CourseGroupListItemDto
            {
                Id = group.Id,
                CourseId = group.CourseId,
                CourseCode = group.Course!.Code,
                CourseTitle = group.Course.Subject!.Title,
                Name = group.Name,
                StudentGroupCount = group.StudentGroups.Count(item => !item.IsDeleted),
                MemberCount = group.Members.Count(member => !member.IsDeleted),
                ActiveMemberCount = group.Members.Count(member => !member.IsDeleted && member.IsActive),
                IsActive = group.IsActive
            })
            .ToListAsync();
    }

    public async Task<CourseGroupFormDto?> GetCourseGroupFormByIdAsync(int id)
    {
        var group = await Context.CourseGroups
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new CourseGroupFormDto
            {
                Id = item.Id,
                CourseId = item.CourseId,
                CourseCode = item.Course!.Code,
                CourseTitle = item.Course.Subject!.Title,
                Name = item.Name,
                IsActive = item.IsActive
            })
            .FirstOrDefaultAsync();

        if (group is null)
        {
            return null;
        }

        group.StudentGroups = await GetCourseGroupStudentGroupsAsync(id);
        group.Members = await GetCourseGroupMembersAsync(id);
        return group;
    }

    public async Task<IList<CourseGroupMemberListItemDto>> GetCourseGroupMembersAsync(int courseGroupId)
    {
        return await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member => member.CourseGroupId == courseGroupId)
            .OrderBy(member => member.User!.BuyerProfile != null && !member.User.BuyerProfile.IsDeleted
                ? member.User.BuyerProfile.LastName
                : member.User!.UserName)
            .ThenBy(member => member.User!.BuyerProfile != null && !member.User.BuyerProfile.IsDeleted
                ? member.User.BuyerProfile.FirstName
                : member.User!.Email)
            .Select(member => new CourseGroupMemberListItemDto
            {
                Id = member.Id,
                CourseGroupId = member.CourseGroupId,
                CourseGroupName = member.CourseGroup!.Name,
                UserId = member.UserId,
                StudentFullName =
                    member.User!.BuyerProfile != null && !member.User.BuyerProfile.IsDeleted
                        ? member.User.BuyerProfile.FirstName + " " +
                          (member.User.BuyerProfile.MiddleName == string.Empty ? string.Empty : member.User.BuyerProfile.MiddleName + " ") +
                          member.User.BuyerProfile.LastName
                        : member.User.UserName ?? string.Empty,
                StudentEmail = member.User!.Email ?? string.Empty,
                EnrollmentId = member.EnrollmentId,
                HasEnrollment = member.EnrollmentId != null,
                IsActive = member.IsActive,
                ImportedFromStudentGroup = member.ImportedFromStudentGroup
            })
            .ToListAsync();
    }

    public async Task<IList<CourseGroupMemberPickerDto>> GetCourseGroupMemberPickerItemsAsync(int courseGroupId)
    {
        var courseId = await Context.CourseGroups
            .Where(group => group.Id == courseGroupId)
            .Select(group => (int?)group.CourseId)
            .FirstOrDefaultAsync();

        if (courseId is null)
        {
            return new List<CourseGroupMemberPickerDto>();
        }

        return await Context.Users
            .AsNoTracking()
            .OrderBy(user => user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                ? user.BuyerProfile.LastName
                : user.UserName)
            .ThenBy(user => user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                ? user.BuyerProfile.FirstName
                : user.Email)
            .Select(user => new CourseGroupMemberPickerDto
            {
                UserId = user.Id,
                StudentFullName =
                    user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                        ? user.BuyerProfile.FirstName + " " +
                          (user.BuyerProfile.MiddleName == string.Empty ? string.Empty : user.BuyerProfile.MiddleName + " ") +
                          user.BuyerProfile.LastName
                        : user.UserName ?? string.Empty,
                StudentEmail = user.Email ?? string.Empty,
                EnrollmentId = user.Enrollments
                    .Where(enrollment => enrollment.CourseId == courseId.Value)
                    .OrderByDescending(enrollment => enrollment.ActivatedAt)
                    .Select(enrollment => (int?)enrollment.Id)
                    .FirstOrDefault(),
                HasEnrollmentForCourse = user.Enrollments.Any(enrollment => enrollment.CourseId == courseId.Value),
                IsAlreadyInCourseGroup = user.CourseGroupMembers.Any(member =>
                    member.CourseGroupId == courseGroupId && !member.IsDeleted && member.IsActive)
            })
            .ToListAsync();
    }

    public async Task<CourseGroupFormDto> CreateCourseGroupAsync(CreateCourseGroupRequest request)
    {
        var name = NormalizeRequired(request.Name, "Nazwa grupy kursu jest wymagana.");

        var courseExists = await Context.Courses.AnyAsync(course => course.Id == request.CourseId);
        if (!courseExists)
        {
            throw new InvalidOperationException("Wybrany kurs nie istnieje.");
        }

        var nameExists = await Context.CourseGroups
            .AnyAsync(group => group.CourseId == request.CourseId && group.Name == name);
        if (nameExists)
        {
            throw new InvalidOperationException("Dla tego kursu istnieje juz grupa o takiej nazwie.");
        }

        await EnsureStudentGroupsExist(request.StudentGroupIds);

        var group = new CourseGroup
        {
            CourseId = request.CourseId,
            Name = name,
            IsActive = request.IsActive,
            StudentGroups = request.StudentGroupIds
                .Distinct()
                .Select(studentGroupId => new CourseGroupStudentGroup
                {
                    StudentGroupId = studentGroupId
                })
                .ToList()
        };

        Context.CourseGroups.Add(group);
        await Context.SaveChangesAsync();

        await SyncMembersFromStudentGroups(group.Id);

        return await GetCourseGroupFormByIdAsync(group.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonej grupy kursu.");
    }

    public async Task<CourseGroupFormDto?> UpdateCourseGroupAsync(UpdateCourseGroupRequest request)
    {
        var group = await Context.CourseGroups
            .FirstOrDefaultAsync(item => item.Id == request.Id);
        if (group is null)
        {
            return null;
        }

        var name = NormalizeRequired(request.Name, "Nazwa grupy kursu jest wymagana.");

        var courseExists = await Context.Courses.AnyAsync(course => course.Id == request.CourseId);
        if (!courseExists)
        {
            throw new InvalidOperationException("Wybrany kurs nie istnieje.");
        }

        var nameExists = await Context.CourseGroups
            .AnyAsync(item => item.Id != request.Id && item.CourseId == request.CourseId && item.Name == name);
        if (nameExists)
        {
            throw new InvalidOperationException("Dla tego kursu istnieje juz grupa o takiej nazwie.");
        }

        await EnsureStudentGroupsExist(request.StudentGroupIds);

        group.CourseId = request.CourseId;
        group.Name = name;
        group.IsActive = request.IsActive;

        await SyncStudentGroups(request.Id, request.StudentGroupIds);
        await Context.SaveChangesAsync();

        await SyncMembersFromStudentGroups(group.Id);

        return await GetCourseGroupFormByIdAsync(group.Id);
    }

    public async Task<CourseGroupMemberListItemDto?> AddCourseGroupMemberAsync(int courseGroupId, AddCourseGroupMemberRequest request)
    {
        var userId = NormalizeRequired(request.UserId, "Uzytkownik jest wymagany.");

        var courseGroup = await Context.CourseGroups
            .AsNoTracking()
            .Where(group => group.Id == courseGroupId)
            .Select(group => new
            {
                group.Id,
                group.CourseId
            })
            .FirstOrDefaultAsync();

        if (courseGroup is null)
        {
            return null;
        }

        await ValidateCourseGroupMemberRequest(courseGroup.CourseId, userId, request.EnrollmentId);

        var memberExists = await Context.CourseGroupMembers
            .AnyAsync(member => member.CourseGroupId == courseGroupId && member.UserId == userId);
        if (memberExists)
        {
            throw new InvalidOperationException("Uzytkownik jest juz przypisany do tej grupy kursu.");
        }

        var member = new CourseGroupMember
        {
            CourseGroupId = courseGroupId,
            UserId = userId,
            EnrollmentId = request.EnrollmentId,
            ImportedFromStudentGroup = request.ImportedFromStudentGroup,
            IsActive = true
        };

        Context.CourseGroupMembers.Add(member);
        await Context.SaveChangesAsync();

        return (await GetCourseGroupMembersAsync(courseGroupId))
            .FirstOrDefault(item => item.Id == member.Id);
    }

    public async Task<IList<CourseGroupMemberListItemDto>> ImportCourseGroupMembersAsync(int courseGroupId, ImportCourseGroupMembersRequest request)
    {
        var courseGroup = await Context.CourseGroups
            .AsNoTracking()
            .Where(group => group.Id == courseGroupId)
            .Select(group => new
            {
                group.Id,
                group.CourseId
            })
            .FirstOrDefaultAsync();

        if (courseGroup is null)
        {
            return new List<CourseGroupMemberListItemDto>();
        }

        var studentGroupExists = await Context.StudentGroups
            .AnyAsync(group => group.Id == request.StudentGroupId);
        if (!studentGroupExists)
        {
            throw new InvalidOperationException("Wybrana grupa studentow nie istnieje.");
        }

        var activeStudentUserIds = await Context.StudentGroupMembers
            .AsNoTracking()
            .Where(member => member.StudentGroupId == request.StudentGroupId && member.IsActive)
            .Select(member => member.UserId)
            .ToListAsync();

        if (activeStudentUserIds.Count == 0)
        {
            return await GetCourseGroupMembersAsync(courseGroupId);
        }

        var existingUserIds = await Context.CourseGroupMembers
            .Where(member => member.CourseGroupId == courseGroupId)
            .Select(member => member.UserId)
            .ToListAsync();

        var existingUserIdSet = existingUserIds.ToHashSet(StringComparer.OrdinalIgnoreCase);
        var usersToAdd = activeStudentUserIds
            .Where(userId => !existingUserIdSet.Contains(userId))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (usersToAdd.Count == 0)
        {
            return await GetCourseGroupMembersAsync(courseGroupId);
        }

        var enrollmentsByUserId = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment => enrollment.CourseId == courseGroup.CourseId && usersToAdd.Contains(enrollment.UserId))
            .GroupBy(enrollment => enrollment.UserId)
            .Select(group => new
            {
                UserId = group.Key,
                EnrollmentId = group
                    .OrderByDescending(enrollment => enrollment.ActivatedAt)
                    .Select(enrollment => (int?)enrollment.Id)
                    .FirstOrDefault()
            })
            .ToDictionaryAsync(item => item.UserId, item => item.EnrollmentId);

        Context.CourseGroupMembers.AddRange(usersToAdd.Select(userId => new CourseGroupMember
        {
            CourseGroupId = courseGroupId,
            UserId = userId,
            EnrollmentId = enrollmentsByUserId.GetValueOrDefault(userId),
            IsActive = true,
            ImportedFromStudentGroup = true
        }));

        var relationExists = await Context.CourseGroupStudentGroups
            .AnyAsync(item => item.CourseGroupId == courseGroupId && item.StudentGroupId == request.StudentGroupId);
        if (!relationExists)
        {
            Context.CourseGroupStudentGroups.Add(new CourseGroupStudentGroup
            {
                CourseGroupId = courseGroupId,
                StudentGroupId = request.StudentGroupId
            });
        }

        await Context.SaveChangesAsync();
        return await GetCourseGroupMembersAsync(courseGroupId);
    }

    public async Task<bool> DeleteCourseGroupMemberAsync(int courseGroupId, int memberId)
    {
        var member = await Context.CourseGroupMembers
            .FirstOrDefaultAsync(item => item.Id == memberId && item.CourseGroupId == courseGroupId);
        if (member is null)
        {
            return false;
        }

        member.IsActive = false;
        member.IsDeleted = true;
        await Context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteCourseGroupAsync(int id)
    {
        var group = await Context.CourseGroups.FirstOrDefaultAsync(item => item.Id == id);
        if (group is null)
        {
            return false;
        }

        group.IsActive = false;
        group.IsDeleted = true;

        var links = await Context.CourseGroupStudentGroups
            .Where(item => item.CourseGroupId == id)
            .ToListAsync();
        foreach (var link in links)
        {
            link.IsDeleted = true;
        }

        var members = await Context.CourseGroupMembers
            .Where(member => member.CourseGroupId == id)
            .ToListAsync();
        foreach (var member in members)
        {
            member.IsActive = false;
            member.IsDeleted = true;
        }

        await Context.SaveChangesAsync();
        return true;
    }

    private async Task<IList<CourseGroupStudentGroupItemDto>> GetCourseGroupStudentGroupsAsync(int courseGroupId)
    {
        return await Context.CourseGroupStudentGroups
            .AsNoTracking()
            .Where(item => item.CourseGroupId == courseGroupId)
            .OrderBy(item => item.StudentGroup!.Code)
            .Select(item => new CourseGroupStudentGroupItemDto
            {
                Id = item.Id,
                CourseGroupId = item.CourseGroupId,
                StudentGroupId = item.StudentGroupId,
                StudentGroupCode = item.StudentGroup!.Code,
                StudentGroupName = item.StudentGroup.Name
            })
            .ToListAsync();
    }

    private async Task SyncStudentGroups(int courseGroupId, IEnumerable<int> requestedStudentGroupIds)
    {
        var requestedIds = requestedStudentGroupIds.Distinct().ToHashSet();
        var currentLinks = await Context.CourseGroupStudentGroups
            .Where(item => item.CourseGroupId == courseGroupId)
            .ToListAsync();

        foreach (var link in currentLinks.Where(link => !requestedIds.Contains(link.StudentGroupId)))
        {
            link.IsDeleted = true;
        }

        var currentIds = currentLinks
            .Where(link => !link.IsDeleted)
            .Select(link => link.StudentGroupId)
            .ToHashSet();

        foreach (var studentGroupId in requestedIds.Where(id => !currentIds.Contains(id)))
        {
            Context.CourseGroupStudentGroups.Add(new CourseGroupStudentGroup
            {
                CourseGroupId = courseGroupId,
                StudentGroupId = studentGroupId
            });
        }
    }

    private async Task SyncMembersFromStudentGroups(int courseGroupId)
    {
        var courseGroup = await Context.CourseGroups
            .AsNoTracking()
            .Where(group => group.Id == courseGroupId)
            .Select(group => new
            {
                group.Id,
                group.CourseId
            })
            .FirstOrDefaultAsync();

        if (courseGroup is null)
        {
            return;
        }

        var studentGroupIds = await Context.CourseGroupStudentGroups
            .AsNoTracking()
            .Where(link => link.CourseGroupId == courseGroupId)
            .Select(link => link.StudentGroupId)
            .ToListAsync();

        var userIds = studentGroupIds.Count == 0
            ? new List<string>()
            : await Context.StudentGroupMembers
            .AsNoTracking()
            .Where(member => studentGroupIds.Contains(member.StudentGroupId) && member.IsActive)
            .Select(member => member.UserId)
            .Distinct()
            .ToListAsync();

        await DeactivateImportedMembersMissingFromStudentGroups(courseGroupId, userIds);

        if (userIds.Count == 0)
        {
            await Context.SaveChangesAsync();
            return;
        }

        var existingUserIds = await Context.CourseGroupMembers
            .Where(member => member.CourseGroupId == courseGroupId)
            .Select(member => member.UserId)
            .ToListAsync();

        var existingSet = existingUserIds.ToHashSet(StringComparer.OrdinalIgnoreCase);
        var usersToAdd = userIds
            .Where(userId => !existingSet.Contains(userId))
            .ToList();

        if (usersToAdd.Count == 0)
        {
            await Context.SaveChangesAsync();
            return;
        }

        var enrollmentsByUserId = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment => enrollment.CourseId == courseGroup.CourseId && usersToAdd.Contains(enrollment.UserId))
            .GroupBy(enrollment => enrollment.UserId)
            .Select(group => new
            {
                UserId = group.Key,
                EnrollmentId = group
                    .OrderByDescending(enrollment => enrollment.ActivatedAt)
                    .Select(enrollment => (int?)enrollment.Id)
                    .FirstOrDefault()
            })
            .ToDictionaryAsync(item => item.UserId, item => item.EnrollmentId);

        Context.CourseGroupMembers.AddRange(usersToAdd.Select(userId => new CourseGroupMember
        {
            CourseGroupId = courseGroupId,
            UserId = userId,
            EnrollmentId = enrollmentsByUserId.GetValueOrDefault(userId),
            IsActive = true,
            ImportedFromStudentGroup = true
        }));

        await Context.SaveChangesAsync();
    }

    private async Task DeactivateImportedMembersMissingFromStudentGroups(int courseGroupId, IList<string> activeStudentGroupUserIds)
    {
        var activeUserIdSet = activeStudentGroupUserIds.ToHashSet(StringComparer.OrdinalIgnoreCase);
        var membersToDeactivate = await Context.CourseGroupMembers
            .Where(member => member.CourseGroupId == courseGroupId && member.ImportedFromStudentGroup)
            .ToListAsync();

        foreach (var member in membersToDeactivate.Where(member => !activeUserIdSet.Contains(member.UserId)))
        {
            member.IsActive = false;
            member.IsDeleted = true;
        }
    }

    private async Task EnsureStudentGroupsExist(IEnumerable<int> studentGroupIds)
    {
        var requestedIds = studentGroupIds.Distinct().ToList();
        if (requestedIds.Count == 0)
        {
            return;
        }

        var existingIds = await Context.StudentGroups
            .Where(group => requestedIds.Contains(group.Id))
            .Select(group => group.Id)
            .ToListAsync();

        var missingIds = requestedIds.Except(existingIds).ToList();
        if (missingIds.Count > 0)
        {
            throw new InvalidOperationException($"Nie istnieja grupy studentow: {string.Join(", ", missingIds)}.");
        }
    }

    private async Task ValidateCourseGroupMemberRequest(int courseId, string userId, int? enrollmentId)
    {
        var userExists = await Context.Users.AnyAsync(user => user.Id == userId);
        if (!userExists)
        {
            throw new InvalidOperationException("Wybrany uzytkownik nie istnieje.");
        }

        if (!enrollmentId.HasValue)
        {
            return;
        }

        var enrollment = await Context.Enrollments
            .AsNoTracking()
            .Where(item => item.Id == enrollmentId.Value)
            .Select(item => new
            {
                item.UserId,
                item.CourseId
            })
            .FirstOrDefaultAsync();

        if (enrollment is null)
        {
            throw new InvalidOperationException("Wybrany zapis nie istnieje.");
        }

        if (enrollment.UserId != userId)
        {
            throw new InvalidOperationException("Wybrany zapis nalezy do innego uzytkownika.");
        }

        if (enrollment.CourseId != courseId)
        {
            throw new InvalidOperationException("Wybrany zapis dotyczy innego kursu.");
        }

        var enrollmentAlreadyAssigned = await Context.CourseGroupMembers
            .AnyAsync(member => member.EnrollmentId == enrollmentId.Value);
        if (enrollmentAlreadyAssigned)
        {
            throw new InvalidOperationException("Wybrany zapis jest juz przypisany do grupy kursu.");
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
}
