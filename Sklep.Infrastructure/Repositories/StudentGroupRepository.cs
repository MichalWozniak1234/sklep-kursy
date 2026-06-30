using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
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
                IsActive = group.IsActive,
                StudyPlanId = group.StudyPlanId,
                StudyPlanName = group.StudyPlan != null ? group.StudyPlan.Name : string.Empty,
                FromSemesterNumber = group.FromSemesterNumber,
                SpecializationId = group.SpecializationId,
                Specialization = group.Specialization != null ? group.Specialization.Name : string.Empty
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
                Notes = item.Notes,
                StudyPlanId = item.StudyPlanId,
                StudyPlanName = item.StudyPlan != null ? item.StudyPlan.Name : string.Empty,
                StudyPlanCode = item.StudyPlan != null ? item.StudyPlan.Code : string.Empty,
                FromSemesterNumber = item.FromSemesterNumber,
                SpecializationId = item.SpecializationId,
                Specialization = item.Specialization != null ? item.Specialization.Name : string.Empty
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
            .OrderBy(member => member.StudentProfile != null
                ? member.StudentProfile.LastName
                : member.User!.UserName)
            .ThenBy(member => member.StudentProfile != null
                ? member.StudentProfile.FirstName
                : member.User!.Email)
            .Select(member => new StudentGroupMemberListItemDto
            {
                Id = member.Id,
                StudentGroupId = member.StudentGroupId,
                StudentGroupCode = member.StudentGroup!.Code,
                StudentProfileId = member.StudentProfileId,
                StudentNumber = member.StudentProfile == null ? string.Empty : member.StudentProfile.StudentNumber,
                UserId = member.UserId,
                StudentFullName =
                    member.StudentProfile != null
                        ? member.StudentProfile.FirstName + " " +
                          (member.StudentProfile.MiddleName == string.Empty ? string.Empty : member.StudentProfile.MiddleName + " ") +
                          member.StudentProfile.LastName
                        : member.User!.UserName ?? string.Empty,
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
        return await Context.StudentProfiles
            .AsNoTracking()
            .Where(student => student.User != null && student.User.IsActive)
            .OrderBy(student => student.LastName)
            .ThenBy(student => student.FirstName)
            .Select(student => new StudentGroupMemberPickerDto
            {
                StudentProfileId = student.Id,
                UserId = student.UserId,
                StudentNumber = student.StudentNumber,
                StudentFullName =
                    student.FirstName + " " +
                    (student.MiddleName == string.Empty ? string.Empty : student.MiddleName + " ") +
                    student.LastName,
                StudentEmail = student.User!.Email ?? student.ContactEmail,
                IsAlreadyInGroup = student.StudentGroupMembers.Any(member =>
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
            Notes = request.Notes.Trim(),
            StudyPlanId = request.StudyPlanId is > 0 ? request.StudyPlanId : null,
            FromSemesterNumber = request.FromSemesterNumber is > 0 ? request.FromSemesterNumber : null,
            SpecializationId = request.SpecializationId is > 0 ? request.SpecializationId : null
        };

        Context.StudentGroups.Add(group);
        await Context.SaveChangesAsync();
        await SyncStudentGroupMembers(group.Id, request.MemberStudentProfileIds, request.MemberUserIds);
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
        group.StudyPlanId = request.StudyPlanId is > 0 ? request.StudyPlanId : null;
        group.FromSemesterNumber = request.FromSemesterNumber is > 0 ? request.FromSemesterNumber : null;
        group.SpecializationId = request.SpecializationId is > 0 ? request.SpecializationId : null;

        await SyncStudentGroupMembers(group.Id, request.MemberStudentProfileIds, request.MemberUserIds);
        await Context.SaveChangesAsync();
        return await GetStudentGroupFormByIdAsync(group.Id);
    }

    public async Task<StudentGroupMemberListItemDto?> AddStudentGroupMemberAsync(int studentGroupId, AddStudentGroupMemberRequest request)
    {
        var student = await GetStudentForMember(request.StudentProfileId, request.UserId);

        var groupExists = await Context.StudentGroups.AnyAsync(group => group.Id == studentGroupId);
        if (!groupExists)
        {
            return null;
        }

        var memberExists = await Context.StudentGroupMembers
            .AnyAsync(member => member.StudentGroupId == studentGroupId &&
                                member.StudentProfileId == student.StudentProfileId);
        if (memberExists)
        {
            throw new InvalidOperationException("Student jest juz przypisany do tej grupy studentow.");
        }

        var member = new StudentGroupMember
        {
            StudentGroupId = studentGroupId,
            StudentProfileId = student.StudentProfileId,
            UserId = student.UserId,
            IsActive = true,
            JoinedAt = request.JoinedAt ?? DateTime.UtcNow,
            Notes = request.Notes.Trim()
        };

        Context.StudentGroupMembers.Add(member);
        await AddStudentToLinkedCourseGroups(studentGroupId, student.StudentProfileId, student.UserId);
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

    private async Task AddStudentToLinkedCourseGroups(int studentGroupId, int studentProfileId, string userId)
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
            .Where(member => member.StudentProfileId == studentProfileId && courseGroupIds.Contains(member.CourseGroupId))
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
                StudentProfileId = studentProfileId,
                UserId = userId,
                EnrollmentId = enrollments.GetValueOrDefault(link.CourseId),
                IsActive = true,
                ImportedFromStudentGroup = true,
                ExcludedFromStudentGroupSync = false,
                ExcludedFromEnrollmentSync = false,
                Source = CourseGroupMemberSource.StudentGroup
            });
        }
    }

    private async Task SyncStudentGroupMembers(
        int studentGroupId,
        IEnumerable<int> memberStudentProfileIds,
        IEnumerable<string> memberUserIds)
    {
        var requestedStudentProfileIds = memberStudentProfileIds
            .Where(studentProfileId => studentProfileId > 0)
            .Distinct()
            .ToList();

        var requestedUserIds = memberUserIds
            .Where(userId => !string.IsNullOrWhiteSpace(userId))
            .Select(userId => userId.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (requestedUserIds.Count > 0)
        {
            var profileIdsFromUsers = await Context.StudentProfiles
                .Where(student => requestedUserIds.Contains(student.UserId))
                .Select(student => student.Id)
                .ToListAsync();

            var missingUserIds = requestedUserIds
                .Except(await Context.StudentProfiles
                    .Where(student => requestedUserIds.Contains(student.UserId))
                    .Select(student => student.UserId)
                    .ToListAsync(), StringComparer.OrdinalIgnoreCase)
                .ToList();

            if (missingUserIds.Count > 0)
            {
                throw new InvalidOperationException($"Nie istnieja profile studentow dla uzytkownikow: {string.Join(", ", missingUserIds)}.");
            }

            requestedStudentProfileIds.AddRange(profileIdsFromUsers);
        }

        requestedStudentProfileIds = requestedStudentProfileIds.Distinct().ToList();
        var students = await Context.StudentProfiles
            .Where(student => requestedStudentProfileIds.Contains(student.Id))
            .Select(student => new
            {
                StudentProfileId = student.Id,
                student.UserId
            })
            .ToListAsync();

        var missingStudentProfileIds = requestedStudentProfileIds
            .Except(students.Select(student => student.StudentProfileId))
            .ToList();
        if (missingStudentProfileIds.Count > 0)
        {
            throw new InvalidOperationException($"Nie istnieja profile studentow: {string.Join(", ", missingStudentProfileIds)}.");
        }

        var requestedSet = requestedStudentProfileIds.ToHashSet();
        var currentMembers = await Context.StudentGroupMembers
            .Where(member => member.StudentGroupId == studentGroupId)
            .ToListAsync();

        foreach (var member in currentMembers.Where(member =>
                     !member.StudentProfileId.HasValue || !requestedSet.Contains(member.StudentProfileId.Value)))
        {
            member.IsActive = false;
            member.LeftAt ??= DateTime.UtcNow;
            member.IsDeleted = true;
        }

        var currentStudentProfileIdSet = currentMembers
            .Where(member => !member.IsDeleted)
            .Select(member => member.StudentProfileId)
            .Where(studentProfileId => studentProfileId.HasValue)
            .Select(studentProfileId => studentProfileId!.Value)
            .ToHashSet();

        foreach (var student in students.Where(student => !currentStudentProfileIdSet.Contains(student.StudentProfileId)))
        {
            Context.StudentGroupMembers.Add(new StudentGroupMember
            {
                StudentGroupId = studentGroupId,
                StudentProfileId = student.StudentProfileId,
                UserId = student.UserId,
                IsActive = true,
                JoinedAt = DateTime.UtcNow,
                Notes = string.Empty
            });

            await AddStudentToLinkedCourseGroups(studentGroupId, student.StudentProfileId, student.UserId);
        }
    }

    private async Task<(int StudentProfileId, string UserId)> GetStudentForMember(int? studentProfileId, string userId)
    {
        var query = Context.StudentProfiles.AsNoTracking();

        if (studentProfileId.HasValue && studentProfileId.Value > 0)
        {
            var student = await query
                .Where(item => item.Id == studentProfileId.Value)
                .Select(item => new { item.Id, item.UserId })
                .FirstOrDefaultAsync();

            if (student is null)
            {
                throw new InvalidOperationException("Wybrany student nie istnieje.");
            }

            return (student.Id, student.UserId);
        }

        var normalizedUserId = NormalizeRequired(userId, "Student jest wymagany.");
        var studentByUser = await query
            .Where(item => item.UserId == normalizedUserId)
            .Select(item => new { item.Id, item.UserId })
            .FirstOrDefaultAsync();

        if (studentByUser is null)
        {
            throw new InvalidOperationException("Wybrany uzytkownik nie ma profilu studenta.");
        }

        return (studentByUser.Id, studentByUser.UserId);
    }
}
