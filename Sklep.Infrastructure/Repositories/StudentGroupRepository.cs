using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.StudentGroups;
using Sklep.Models.Requests.StudentGroups;

namespace Sklep.Infrastructure.Repositories;

public class StudentGroupRepository : BaseRepository, IStudentGroupRepository
{
    public StudentGroupRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<StudentGroupListItemDto>> GetStudentGroupListAsync()
    {
        return await Context.StudentGroups
            .AsNoTracking()
            .OrderBy(group => group.Code)
            .Select(group => new StudentGroupListItemDto
            {
                Id = group.Id,
                Code = group.Code,
                Name = group.Name,
                CurrentSemesterNumber = group.CurrentSemesterNumber,
                MemberCount = group.Members.Count(member => !member.IsDeleted),
                ActiveMemberCount = group.Members.Count(member => !member.IsDeleted && member.IsActive),
                IsActive = group.IsActive
            })
            .ToListAsync();
    }

    public async Task<StudentGroupFormDto?> GetStudentGroupFormByIdAsync(int id)
    {
        var group = await Context.StudentGroups
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new StudentGroupFormDto
            {
                Id = item.Id,
                Code = item.Code,
                Name = item.Name,
                IsActive = item.IsActive,
                CurrentSemesterNumber = item.CurrentSemesterNumber,
                Notes = item.Notes
            })
            .FirstOrDefaultAsync();

        if (group is null)
        {
            return null;
        }

        group.Members = await GetStudentGroupMembersAsync(id);
        return group;
    }

    public async Task<IList<StudentGroupMemberListItemDto>> GetStudentGroupMembersAsync(int studentGroupId)
    {
        return await Context.StudentGroupMembers
            .AsNoTracking()
            .Where(member => member.StudentGroupId == studentGroupId)
            .OrderBy(member => member.User!.BuyerProfile != null && !member.User.BuyerProfile.IsDeleted
                ? member.User.BuyerProfile.LastName
                : member.User!.UserName)
            .ThenBy(member => member.User!.BuyerProfile != null && !member.User.BuyerProfile.IsDeleted
                ? member.User.BuyerProfile.FirstName
                : member.User!.Email)
            .Select(member => new StudentGroupMemberListItemDto
            {
                Id = member.Id,
                StudentGroupId = member.StudentGroupId,
                StudentGroupCode = member.StudentGroup!.Code,
                UserId = member.UserId,
                StudentFullName =
                    member.User!.BuyerProfile != null && !member.User.BuyerProfile.IsDeleted
                        ? member.User.BuyerProfile.FirstName + " " +
                          (member.User.BuyerProfile.MiddleName == string.Empty ? string.Empty : member.User.BuyerProfile.MiddleName + " ") +
                          member.User.BuyerProfile.LastName
                        : member.User.UserName ?? string.Empty,
                StudentEmail = member.User!.Email ?? string.Empty,
                IsActive = member.IsActive,
                JoinedAt = member.JoinedAt,
                LeftAt = member.LeftAt,
                Notes = member.Notes
            })
            .ToListAsync();
    }

    public async Task<IList<StudentGroupMemberPickerDto>> GetStudentGroupMemberPickerItemsAsync(int studentGroupId)
    {
        return await Context.Users
            .AsNoTracking()
            .OrderBy(user => user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                ? user.BuyerProfile.LastName
                : user.UserName)
            .ThenBy(user => user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                ? user.BuyerProfile.FirstName
                : user.Email)
            .Select(user => new StudentGroupMemberPickerDto
            {
                UserId = user.Id,
                StudentFullName =
                    user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                        ? user.BuyerProfile.FirstName + " " +
                          (user.BuyerProfile.MiddleName == string.Empty ? string.Empty : user.BuyerProfile.MiddleName + " ") +
                          user.BuyerProfile.LastName
                        : user.UserName ?? string.Empty,
                StudentEmail = user.Email ?? string.Empty,
                IsAlreadyInGroup = user.StudentGroupMembers.Any(member =>
                    member.StudentGroupId == studentGroupId && !member.IsDeleted && member.IsActive)
            })
            .ToListAsync();
    }

    public async Task<StudentGroupFormDto> CreateStudentGroupAsync(CreateStudentGroupRequest request)
    {
        var code = NormalizeRequired(request.Code, "Kod grupy jest wymagany.");
        var name = NormalizeRequired(request.Name, "Nazwa grupy jest wymagana.");

        if (await Context.StudentGroups.AnyAsync(group => group.Code == code))
        {
            throw new InvalidOperationException("Grupa studentow z takim kodem juz istnieje.");
        }

        var group = new StudentGroup
        {
            Code = code,
            Name = name,
            IsActive = request.IsActive,
            CurrentSemesterNumber = request.CurrentSemesterNumber,
            Notes = request.Notes.Trim()
        };

        Context.StudentGroups.Add(group);
        await Context.SaveChangesAsync();

        return await GetStudentGroupFormByIdAsync(group.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonej grupy studentow.");
    }

    public async Task<StudentGroupFormDto?> UpdateStudentGroupAsync(UpdateStudentGroupRequest request)
    {
        var group = await Context.StudentGroups.FirstOrDefaultAsync(item => item.Id == request.Id);
        if (group is null)
        {
            return null;
        }

        var code = NormalizeRequired(request.Code, "Kod grupy jest wymagany.");
        var name = NormalizeRequired(request.Name, "Nazwa grupy jest wymagana.");

        var codeExists = await Context.StudentGroups
            .AnyAsync(item => item.Id != request.Id && item.Code == code);
        if (codeExists)
        {
            throw new InvalidOperationException("Grupa studentow z takim kodem juz istnieje.");
        }

        group.Code = code;
        group.Name = name;
        group.IsActive = request.IsActive;
        group.CurrentSemesterNumber = request.CurrentSemesterNumber;
        group.Notes = request.Notes.Trim();

        await Context.SaveChangesAsync();
        return await GetStudentGroupFormByIdAsync(group.Id);
    }

    public async Task<StudentGroupMemberListItemDto?> AddStudentGroupMemberAsync(int studentGroupId, AddStudentGroupMemberRequest request)
    {
        var userId = NormalizeRequired(request.UserId, "Uzytkownik jest wymagany.");

        var groupExists = await Context.StudentGroups.AnyAsync(group => group.Id == studentGroupId);
        if (!groupExists)
        {
            return null;
        }

        var userExists = await Context.Users.AnyAsync(user => user.Id == userId);
        if (!userExists)
        {
            throw new InvalidOperationException("Wybrany uzytkownik nie istnieje.");
        }

        var memberExists = await Context.StudentGroupMembers
            .AnyAsync(member => member.StudentGroupId == studentGroupId && member.UserId == userId);
        if (memberExists)
        {
            throw new InvalidOperationException("Uzytkownik jest juz przypisany do tej grupy studentow.");
        }

        var member = new StudentGroupMember
        {
            StudentGroupId = studentGroupId,
            UserId = userId,
            IsActive = true,
            JoinedAt = request.JoinedAt ?? DateTime.UtcNow,
            Notes = request.Notes.Trim()
        };

        Context.StudentGroupMembers.Add(member);
        await AddUserToLinkedCourseGroups(studentGroupId, userId);
        await Context.SaveChangesAsync();

        return (await GetStudentGroupMembersAsync(studentGroupId))
            .FirstOrDefault(item => item.Id == member.Id);
    }

    public async Task<bool> DeleteStudentGroupMemberAsync(int studentGroupId, int memberId)
    {
        var member = await Context.StudentGroupMembers
            .FirstOrDefaultAsync(item => item.Id == memberId && item.StudentGroupId == studentGroupId);

        if (member is null)
        {
            return false;
        }

        member.IsActive = false;
        member.LeftAt ??= DateTime.UtcNow;
        member.IsDeleted = true;
        await Context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteStudentGroupAsync(int id)
    {
        var group = await Context.StudentGroups.FirstOrDefaultAsync(item => item.Id == id);
        if (group is null)
        {
            return false;
        }

        group.IsActive = false;
        group.IsDeleted = true;

        var members = await Context.StudentGroupMembers
            .Where(member => member.StudentGroupId == id)
            .ToListAsync();

        foreach (var member in members)
        {
            member.IsActive = false;
            member.LeftAt ??= DateTime.UtcNow;
            member.IsDeleted = true;
        }

        var courseGroupLinks = await Context.CourseGroupStudentGroups
            .Where(link => link.StudentGroupId == id)
            .ToListAsync();

        foreach (var link in courseGroupLinks)
        {
            link.IsDeleted = true;
        }

        await Context.SaveChangesAsync();
        return true;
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

    private async Task AddUserToLinkedCourseGroups(int studentGroupId, string userId)
    {
        var linkedCourseGroups = await Context.CourseGroupStudentGroups
            .AsNoTracking()
            .Where(link => link.StudentGroupId == studentGroupId && link.CourseGroup!.IsActive)
            .Select(link => new
            {
                link.CourseGroupId,
                link.CourseGroup!.CourseId
            })
            .ToListAsync();

        if (linkedCourseGroups.Count == 0)
        {
            return;
        }

        var courseGroupIds = linkedCourseGroups
            .Select(link => link.CourseGroupId)
            .ToList();

        var existingCourseGroupIds = await Context.CourseGroupMembers
            .Where(member => member.UserId == userId && courseGroupIds.Contains(member.CourseGroupId))
            .Select(member => member.CourseGroupId)
            .ToListAsync();

        var existingSet = existingCourseGroupIds.ToHashSet();
        var courseIds = linkedCourseGroups
            .Select(link => link.CourseId)
            .Distinct()
            .ToList();

        var enrollments = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment => enrollment.UserId == userId && courseIds.Contains(enrollment.CourseId))
            .GroupBy(enrollment => enrollment.CourseId)
            .Select(group => new
            {
                CourseId = group.Key,
                EnrollmentId = group
                    .OrderByDescending(enrollment => enrollment.ActivatedAt)
                    .Select(enrollment => (int?)enrollment.Id)
                    .FirstOrDefault()
            })
            .ToDictionaryAsync(item => item.CourseId, item => item.EnrollmentId);

        foreach (var link in linkedCourseGroups.Where(link => !existingSet.Contains(link.CourseGroupId)))
        {
            Context.CourseGroupMembers.Add(new CourseGroupMember
            {
                CourseGroupId = link.CourseGroupId,
                UserId = userId,
                EnrollmentId = enrollments.GetValueOrDefault(link.CourseId),
                IsActive = true,
                ImportedFromStudentGroup = true
            });
        }
    }
}
