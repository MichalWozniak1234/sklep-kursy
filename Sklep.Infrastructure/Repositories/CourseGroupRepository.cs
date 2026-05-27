using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.CourseGroups;
using Sklep.Models.Requests.CourseGroups;

namespace Sklep.Infrastructure.Repositories;

public class CourseGroupRepository : BaseRepository, ICourseGroupRepository
{
    private readonly ICourseGroupAssignmentService _courseGroupAssignmentService;

    public CourseGroupRepository(
        SklepDbContext context,
        ICourseGroupAssignmentService courseGroupAssignmentService) : base(context)
    {
        _courseGroupAssignmentService = courseGroupAssignmentService;
    }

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
                StudentGroupIds = group.StudentGroups
                    .Where(item => !item.IsDeleted)
                    .Select(item => item.StudentGroupId)
                    .ToList(),
                StudentProfileIds = group.Members
                    .Where(member => !member.IsDeleted && member.IsActive && member.StudentProfileId.HasValue)
                    .Select(member => member.StudentProfileId!.Value)
                    .Distinct()
                    .ToList(),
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
            .OrderBy(member => member.StudentProfile != null
                ? member.StudentProfile.LastName
                : member.User!.BuyerProfile != null && !member.User.BuyerProfile.IsDeleted
                    ? member.User.BuyerProfile.LastName
                    : member.User!.UserName)
            .ThenBy(member => member.StudentProfile != null
                ? member.StudentProfile.FirstName
                : member.User!.BuyerProfile != null && !member.User.BuyerProfile.IsDeleted
                    ? member.User.BuyerProfile.FirstName
                    : member.User!.Email)
            .Select(member => new CourseGroupMemberListItemDto
            {
                Id = member.Id,
                CourseGroupId = member.CourseGroupId,
                CourseGroupName = member.CourseGroup!.Name,
                StudentProfileId = member.StudentProfileId,
                StudentNumber = member.StudentProfile == null ? string.Empty : member.StudentProfile.StudentNumber,
                UserId = member.UserId,
                StudentFullName =
                    member.StudentProfile != null
                        ? member.StudentProfile.FirstName + " " +
                          (member.StudentProfile.MiddleName == string.Empty ? string.Empty : member.StudentProfile.MiddleName + " ") +
                          member.StudentProfile.LastName
                        : member.User!.BuyerProfile != null && !member.User.BuyerProfile.IsDeleted
                        ? member.User.BuyerProfile.FirstName + " " +
                          (member.User.BuyerProfile.MiddleName == string.Empty ? string.Empty : member.User.BuyerProfile.MiddleName + " ") +
                          member.User.BuyerProfile.LastName
                        : member.User.UserName ?? string.Empty,
                StudentEmail = member.User!.Email ?? string.Empty,
                EnrollmentId = member.EnrollmentId,
                HasEnrollment = member.EnrollmentId != null,
                IsActive = member.IsActive,
                Source = (int)member.Source,
                ImportedFromStudentGroup = member.ImportedFromStudentGroup,
                ExcludedFromStudentGroupSync = member.ExcludedFromStudentGroupSync,
                SourceLabel = member.Source == CourseGroupMemberSource.StudentGroup
                    ? "Grupa studentow"
                    : member.Source == CourseGroupMemberSource.Enrollment
                        ? "Zapis"
                        : "Recznie"
            })
            .ToListAsync();
    }

    public async Task<IList<CourseGroupMemberPickerDto>> GetCourseGroupMemberPickerItemsAsync(int courseGroupId, int? courseId = null)
    {
        var targetCourseId = courseId ?? await Context.CourseGroups
            .Where(group => group.Id == courseGroupId)
            .Select(group => (int?)group.CourseId)
            .FirstOrDefaultAsync();

        if (targetCourseId is null)
        {
            return new List<CourseGroupMemberPickerDto>();
        }

        var students = await Context.StudentProfiles
            .AsNoTracking()
            .Where(student => student.User != null && student.User.IsActive)
            .OrderBy(student => student.LastName)
            .ThenBy(student => student.FirstName)
            .Select(student => new CourseGroupMemberPickerDto
            {
                StudentProfileId = student.Id,
                UserId = student.UserId,
                StudentNumber = student.StudentNumber,
                StudentFullName =
                    student.FirstName + " " +
                    (student.MiddleName == string.Empty ? string.Empty : student.MiddleName + " ") +
                    student.LastName,
                StudentEmail = student.User!.Email ?? student.ContactEmail,
                EnrollmentId = Context.Enrollments
                    .Where(enrollment => enrollment.CourseId == targetCourseId.Value &&
                                         (enrollment.UserId == student.UserId ||
                                          (!string.IsNullOrWhiteSpace(student.PortalCustomerUserId) &&
                                           enrollment.UserId == student.PortalCustomerUserId)))
                    .OrderByDescending(enrollment => enrollment.ActivatedAt)
                    .Select(enrollment => (int?)enrollment.Id)
                    .FirstOrDefault(),
                HasEnrollmentForCourse = Context.Enrollments.Any(enrollment =>
                    enrollment.CourseId == targetCourseId.Value &&
                    (enrollment.UserId == student.UserId ||
                     (!string.IsNullOrWhiteSpace(student.PortalCustomerUserId) &&
                      enrollment.UserId == student.PortalCustomerUserId))),
                IsAlreadyInCourseGroup = courseGroupId > 0 && student.CourseGroupMembers.Any(member =>
                    member.CourseGroupId == courseGroupId && !member.IsDeleted && member.IsActive),
                Source = "Student"
            })
            .ToListAsync();

        var studentUserIds = students
            .Select(student => student.UserId)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
        var linkedCustomerUserIds = await Context.StudentProfiles
            .AsNoTracking()
            .Where(student => !student.IsDeleted &&
                              student.PortalCustomerUserId != null &&
                              student.PortalCustomerUserId != string.Empty)
            .Select(student => student.PortalCustomerUserId!)
            .ToListAsync();
        var linkedCustomerUserIdSet = linkedCustomerUserIds.ToHashSet(StringComparer.OrdinalIgnoreCase);

        var customerRoleId = await Context.Roles
            .Where(role => role.NormalizedName == RoleNames.Customer.ToUpperInvariant())
            .Select(role => role.Id)
            .FirstOrDefaultAsync();

        var customers = string.IsNullOrWhiteSpace(customerRoleId)
            ? new List<CourseGroupMemberPickerDto>()
            : await Context.Users
            .AsNoTracking()
            .Where(user => !studentUserIds.Contains(user.Id) &&
                           !linkedCustomerUserIdSet.Contains(user.Id) &&
                           Context.UserRoles.Any(userRole =>
                               userRole.UserId == user.Id && userRole.RoleId == customerRoleId))
            .OrderBy(user => user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                ? user.BuyerProfile.LastName
                : user.UserName)
            .ThenBy(user => user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                ? user.BuyerProfile.FirstName
                : user.Email)
            .Select(user => new CourseGroupMemberPickerDto
            {
                StudentProfileId = null,
                UserId = user.Id,
                StudentNumber = string.Empty,
                StudentFullName =
                    user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                        ? user.BuyerProfile.FirstName + " " +
                          (user.BuyerProfile.MiddleName == string.Empty ? string.Empty : user.BuyerProfile.MiddleName + " ") +
                          user.BuyerProfile.LastName
                        : user.UserName ?? string.Empty,
                StudentEmail = user.Email ?? string.Empty,
                EnrollmentId = user.Enrollments
                    .Where(enrollment => enrollment.CourseId == targetCourseId.Value)
                    .OrderByDescending(enrollment => enrollment.ActivatedAt)
                    .Select(enrollment => (int?)enrollment.Id)
                    .FirstOrDefault(),
                HasEnrollmentForCourse = true,
                IsAlreadyInCourseGroup = courseGroupId > 0 && user.CourseGroupMembers.Any(member =>
                    member.CourseGroupId == courseGroupId && !member.IsDeleted && member.IsActive),
                Source = "Customer"
            })
            .ToListAsync();

        foreach (var customer in customers)
        {
            customer.HasEnrollmentForCourse = customer.EnrollmentId != null;
        }

        return students.Concat(customers).ToList();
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

        await SyncExcludedStudentGroupMembers(
            group.Id,
            group.CourseId,
            request.ExcludedStudentGroupMemberStudentProfileIds,
            request.ExcludedStudentGroupMemberUserIds);
        await SyncMembersFromStudentGroups(group.Id);
        await _courseGroupAssignmentService.AssignEnrollmentsForCourseAsync(group.CourseId);
        await SyncRequestedCourseGroupMembers(
            group.Id,
            group.CourseId,
            request.MemberStudentProfileIds,
            request.MemberUserIds);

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

        await SyncExcludedStudentGroupMembers(
            group.Id,
            group.CourseId,
            request.ExcludedStudentGroupMemberStudentProfileIds,
            request.ExcludedStudentGroupMemberUserIds);
        await SyncMembersFromStudentGroups(group.Id);
        await _courseGroupAssignmentService.AssignEnrollmentsForCourseAsync(group.CourseId);
        await SyncRequestedCourseGroupMembers(
            group.Id,
            group.CourseId,
            request.MemberStudentProfileIds,
            request.MemberUserIds);

        return await GetCourseGroupFormByIdAsync(group.Id);
    }

    public async Task<CourseGroupMemberListItemDto?> AddCourseGroupMemberAsync(int courseGroupId, AddCourseGroupMemberRequest request)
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
            return null;
        }

        var target = await GetCourseGroupMemberTarget(courseGroup.CourseId, request.StudentProfileId, request.UserId, request.EnrollmentId);

        var memberExists = target.StudentProfileId.HasValue
            ? await Context.CourseGroupMembers.AnyAsync(member =>
                member.CourseGroupId == courseGroupId && member.StudentProfileId == target.StudentProfileId.Value)
            : await Context.CourseGroupMembers.AnyAsync(member =>
                member.CourseGroupId == courseGroupId && member.StudentProfileId == null && member.UserId == target.UserId);
        if (memberExists)
        {
            throw new InvalidOperationException("Osoba jest juz przypisana do tej grupy kursu.");
        }

        var member = new CourseGroupMember
        {
            CourseGroupId = courseGroupId,
            StudentProfileId = target.StudentProfileId,
            UserId = target.UserId,
            EnrollmentId = target.EnrollmentId,
            ImportedFromStudentGroup = request.ImportedFromStudentGroup,
            ExcludedFromStudentGroupSync = false,
            ExcludedFromEnrollmentSync = false,
            Source = request.ImportedFromStudentGroup
                ? CourseGroupMemberSource.StudentGroup
                : CourseGroupMemberSource.Manual,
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

        var activeStudents = await Context.StudentGroupMembers
            .AsNoTracking()
            .Where(member => member.StudentGroupId == request.StudentGroupId &&
                             member.IsActive &&
                             member.StudentProfileId != null)
            .Select(member => new
            {
                StudentProfileId = member.StudentProfileId!.Value,
                member.UserId
            })
            .ToListAsync();

        if (activeStudents.Count == 0)
        {
            return await GetCourseGroupMembersAsync(courseGroupId);
        }

        var existingStudentProfileIds = await Context.CourseGroupMembers
            .IgnoreQueryFilters()
            .Where(member => member.CourseGroupId == courseGroupId)
            .Where(member => member.StudentProfileId != null)
            .Select(member => member.StudentProfileId!.Value)
            .ToListAsync();

        var existingStudentProfileIdSet = existingStudentProfileIds.ToHashSet();
        var studentsToAdd = activeStudents
            .Where(student => !existingStudentProfileIdSet.Contains(student.StudentProfileId))
            .GroupBy(student => student.StudentProfileId)
            .Select(group => group.First())
            .ToList();

        if (studentsToAdd.Count == 0)
        {
            return await GetCourseGroupMembersAsync(courseGroupId);
        }

        var usersToAdd = studentsToAdd.Select(student => student.UserId).ToList();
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

        Context.CourseGroupMembers.AddRange(studentsToAdd.Select(student => new CourseGroupMember
        {
            CourseGroupId = courseGroupId,
            StudentProfileId = student.StudentProfileId,
            UserId = student.UserId,
            EnrollmentId = enrollmentsByUserId.GetValueOrDefault(student.UserId),
            IsActive = true,
            ImportedFromStudentGroup = true,
            ExcludedFromStudentGroupSync = false,
            ExcludedFromEnrollmentSync = false,
            Source = CourseGroupMemberSource.StudentGroup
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
        if (member.ImportedFromStudentGroup || member.Source == CourseGroupMemberSource.StudentGroup)
        {
            member.ExcludedFromStudentGroupSync = true;
        }

        if (member.EnrollmentId.HasValue || member.Source == CourseGroupMemberSource.Enrollment)
        {
            member.ExcludedFromEnrollmentSync = true;
        }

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

        var students = studentGroupIds.Count == 0
            ? new List<StudentGroupSyncItem>()
            : await Context.StudentGroupMembers
            .AsNoTracking()
            .Where(member => studentGroupIds.Contains(member.StudentGroupId) &&
                             member.IsActive &&
                             member.StudentProfileId != null)
            .Select(member => new StudentGroupSyncItem
            {
                StudentProfileId = member.StudentProfileId!.Value,
                UserId = member.UserId
            })
            .Distinct()
            .ToListAsync();

        await DeactivateImportedMembersMissingFromStudentGroups(
            courseGroupId,
            students.Select(student => student.StudentProfileId).ToList());

        if (students.Count == 0)
        {
            await Context.SaveChangesAsync();
            return;
        }

        var existingMembers = await Context.CourseGroupMembers
            .IgnoreQueryFilters()
            .Where(member => member.CourseGroupId == courseGroupId)
            .Where(member => member.StudentProfileId != null)
            .ToListAsync();

        var existingByStudentProfileId = existingMembers
            .Where(member => member.StudentProfileId.HasValue)
            .GroupBy(member => member.StudentProfileId!.Value)
            .ToDictionary(group => group.Key, group => group.First());
        var existingSet = existingByStudentProfileId.Keys.ToHashSet();
        var studentsToAdd = students
            .GroupBy(student => student.StudentProfileId)
            .Select(group => group.First())
            .Where(student => !existingSet.Contains(student.StudentProfileId))
            .ToList();
        var studentsToRestore = students
            .GroupBy(student => student.StudentProfileId)
            .Select(group => group.First())
            .Where(student => existingByStudentProfileId.TryGetValue(student.StudentProfileId, out var member) &&
                              (member.IsDeleted || !member.IsActive) &&
                              !member.ExcludedFromStudentGroupSync)
            .ToList();

        if (studentsToAdd.Count == 0 && studentsToRestore.Count == 0)
        {
            await Context.SaveChangesAsync();
            return;
        }

        var usersToAdd = studentsToAdd
            .Concat(studentsToRestore)
            .Select(student => student.UserId)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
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

        foreach (var student in studentsToRestore)
        {
            var member = existingByStudentProfileId[student.StudentProfileId];
            member.UserId = student.UserId;
            member.EnrollmentId = enrollmentsByUserId.GetValueOrDefault(student.UserId);
            member.IsActive = true;
            member.IsDeleted = false;
            member.ImportedFromStudentGroup = true;
            member.ExcludedFromStudentGroupSync = false;
            member.ExcludedFromEnrollmentSync = false;
            member.Source = CourseGroupMemberSource.StudentGroup;
        }

        Context.CourseGroupMembers.AddRange(studentsToAdd.Select(student => new CourseGroupMember
        {
            CourseGroupId = courseGroupId,
            StudentProfileId = student.StudentProfileId,
            UserId = student.UserId,
            EnrollmentId = enrollmentsByUserId.GetValueOrDefault(student.UserId),
            IsActive = true,
            ImportedFromStudentGroup = true,
            ExcludedFromStudentGroupSync = false,
            ExcludedFromEnrollmentSync = false,
            Source = CourseGroupMemberSource.StudentGroup
        }));

        await Context.SaveChangesAsync();
    }

    private async Task SyncMembersFromCustomerEnrollments(int courseGroupId)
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

        var customerRoleId = await Context.Roles
            .Where(role => role.NormalizedName == RoleNames.Customer.ToUpperInvariant())
            .Select(role => role.Id)
            .FirstOrDefaultAsync();

        if (string.IsNullOrWhiteSpace(customerRoleId))
        {
            return;
        }

        var customerEnrollments = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment => enrollment.CourseId == courseGroup.CourseId &&
                                 Context.UserRoles.Any(userRole =>
                                     userRole.UserId == enrollment.UserId &&
                                     userRole.RoleId == customerRoleId) &&
                                 !Context.StudentProfiles.Any(student =>
                                     student.UserId == enrollment.UserId))
            .Select(enrollment => new
            {
                enrollment.Id,
                enrollment.UserId,
                StudentProfileId = Context.StudentProfiles
                    .Where(student => !student.IsDeleted &&
                                      student.PortalCustomerUserId == enrollment.UserId)
                    .Select(student => (int?)student.Id)
                    .FirstOrDefault(),
                StudentUserId = Context.StudentProfiles
                    .Where(student => !student.IsDeleted &&
                                      student.PortalCustomerUserId == enrollment.UserId)
                    .Select(student => student.UserId)
                    .FirstOrDefault()
            })
            .ToListAsync();

        if (customerEnrollments.Count == 0)
        {
            return;
        }

        var enrollmentIds = customerEnrollments
            .Select(enrollment => enrollment.Id)
            .ToList();
        var existingMembersByEnrollmentId = await Context.CourseGroupMembers
            .IgnoreQueryFilters()
            .Where(member => member.EnrollmentId.HasValue &&
                             enrollmentIds.Contains(member.EnrollmentId.Value))
            .ToDictionaryAsync(member => member.EnrollmentId!.Value);

        foreach (var enrollment in customerEnrollments)
        {
            var targetUserId = string.IsNullOrWhiteSpace(enrollment.StudentUserId)
                ? enrollment.UserId
                : enrollment.StudentUserId;

            if (existingMembersByEnrollmentId.TryGetValue(enrollment.Id, out var existingMember))
            {
                if (existingMember.CourseGroupId != courseGroupId)
                {
                    continue;
                }

                existingMember.StudentProfileId = enrollment.StudentProfileId;
                existingMember.UserId = targetUserId;
                existingMember.IsActive = true;
                existingMember.IsDeleted = false;
                existingMember.ImportedFromStudentGroup = false;
                existingMember.ExcludedFromStudentGroupSync = false;
                existingMember.ExcludedFromEnrollmentSync = false;
                existingMember.Source = CourseGroupMemberSource.Enrollment;
                continue;
            }

            Context.CourseGroupMembers.Add(new CourseGroupMember
            {
                CourseGroupId = courseGroupId,
                StudentProfileId = enrollment.StudentProfileId,
                UserId = targetUserId,
                EnrollmentId = enrollment.Id,
                IsActive = true,
                ImportedFromStudentGroup = false,
                ExcludedFromStudentGroupSync = false,
                ExcludedFromEnrollmentSync = false,
                Source = CourseGroupMemberSource.Enrollment
            });
        }

        await Context.SaveChangesAsync();
    }

    private async Task DeactivateImportedMembersMissingFromStudentGroups(
        int courseGroupId,
        IList<int> activeStudentGroupStudentProfileIds)
    {
        var activeStudentProfileIdSet = activeStudentGroupStudentProfileIds.ToHashSet();
        var membersToDeactivate = await Context.CourseGroupMembers
            .Where(member => member.CourseGroupId == courseGroupId && member.ImportedFromStudentGroup)
            .ToListAsync();

        foreach (var member in membersToDeactivate.Where(member =>
                     member.ExcludedFromStudentGroupSync ||
                     !member.StudentProfileId.HasValue ||
                     !activeStudentProfileIdSet.Contains(member.StudentProfileId.Value)))
        {
            member.IsActive = false;
            member.IsDeleted = true;
        }
    }

    private async Task SyncExcludedStudentGroupMembers(
        int courseGroupId,
        int courseId,
        IEnumerable<int> excludedStudentProfileIds,
        IEnumerable<string> excludedUserIds)
    {
        var excludedStudentProfileIdSet = excludedStudentProfileIds
            .Where(studentProfileId => studentProfileId > 0)
            .Distinct()
            .ToHashSet();

        var excludedUserSet = excludedUserIds
            .Where(userId => !string.IsNullOrWhiteSpace(userId))
            .Select(userId => userId.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        if (excludedUserSet.Count > 0)
        {
            var profileIdsFromUsers = await Context.StudentProfiles
                .Where(student => excludedUserSet.Contains(student.UserId))
                .Select(student => student.Id)
                .ToListAsync();

            foreach (var profileId in profileIdsFromUsers)
            {
                excludedStudentProfileIdSet.Add(profileId);
            }
        }

        if (excludedStudentProfileIdSet.Count == 0)
        {
            return;
        }

        var existingMembers = await Context.CourseGroupMembers
            .IgnoreQueryFilters()
            .Where(member => member.CourseGroupId == courseGroupId &&
                             member.StudentProfileId != null &&
                             excludedStudentProfileIdSet.Contains(member.StudentProfileId.Value))
            .ToListAsync();

        foreach (var member in existingMembers)
        {
            member.IsActive = false;
            member.IsDeleted = true;
            member.ImportedFromStudentGroup = true;
            member.ExcludedFromStudentGroupSync = true;
            member.Source = CourseGroupMemberSource.StudentGroup;
        }

        var existingSet = existingMembers
            .Where(member => member.StudentProfileId.HasValue)
            .Select(member => member.StudentProfileId!.Value)
            .ToHashSet();
        var studentProfileIdsToCreate = excludedStudentProfileIdSet
            .Where(studentProfileId => !existingSet.Contains(studentProfileId))
            .ToList();

        if (studentProfileIdsToCreate.Count == 0)
        {
            return;
        }

        var studentsToCreate = await Context.StudentProfiles
            .AsNoTracking()
            .Where(student => studentProfileIdsToCreate.Contains(student.Id))
            .Select(student => new
            {
                StudentProfileId = student.Id,
                student.UserId
            })
            .ToListAsync();

        var usersToCreate = studentsToCreate.Select(student => student.UserId).ToList();
        var enrollmentsByUserId = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment => enrollment.CourseId == courseId && usersToCreate.Contains(enrollment.UserId))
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

        Context.CourseGroupMembers.AddRange(studentsToCreate.Select(student => new CourseGroupMember
        {
            CourseGroupId = courseGroupId,
            StudentProfileId = student.StudentProfileId,
            UserId = student.UserId,
            EnrollmentId = enrollmentsByUserId.GetValueOrDefault(student.UserId),
            IsActive = false,
            IsDeleted = true,
            ImportedFromStudentGroup = true,
            ExcludedFromStudentGroupSync = true,
            ExcludedFromEnrollmentSync = false,
            Source = CourseGroupMemberSource.StudentGroup
        }));

        await Context.SaveChangesAsync();
    }

    private async Task SyncRequestedCourseGroupMembers(
        int courseGroupId,
        int courseId,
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
            var existingUserIds = await Context.Users
                .Where(user => requestedUserIds.Contains(user.Id))
                .Select(user => user.Id)
                .ToListAsync();

            var missingUserIds = requestedUserIds
                .Except(existingUserIds, StringComparer.OrdinalIgnoreCase)
                .ToList();

            if (missingUserIds.Count > 0)
            {
                throw new InvalidOperationException($"Nie istnieja uzytkownicy: {string.Join(", ", missingUserIds)}.");
            }
        }

        if (requestedStudentProfileIds.Count > 0)
        {
            var existingStudentProfileIds = await Context.StudentProfiles
                .Where(student => requestedStudentProfileIds.Contains(student.Id))
                .Select(student => student.Id)
                .ToListAsync();

            var missingStudentProfileIds = requestedStudentProfileIds
                .Except(existingStudentProfileIds)
                .ToList();

            if (missingStudentProfileIds.Count > 0)
            {
                throw new InvalidOperationException($"Nie istnieja profile studentow: {string.Join(", ", missingStudentProfileIds)}.");
            }
        }

        var requestedStudentProfileIdSet = requestedStudentProfileIds.ToHashSet();
        var requestedUserIdSet = requestedUserIds.ToHashSet(StringComparer.OrdinalIgnoreCase);
        var currentMembers = await Context.CourseGroupMembers
            .Where(member => member.CourseGroupId == courseGroupId)
            .ToListAsync();

        foreach (var member in currentMembers.Where(member =>
                     !member.ImportedFromStudentGroup &&
                     (member.StudentProfileId.HasValue
                         ? !requestedStudentProfileIdSet.Contains(member.StudentProfileId.Value)
                         : !requestedUserIdSet.Contains(member.UserId))))
        {
            if (member.EnrollmentId.HasValue || member.Source == CourseGroupMemberSource.Enrollment)
            {
                member.ExcludedFromEnrollmentSync = true;
            }

            member.IsActive = false;
            member.IsDeleted = true;
        }

        var currentStudentProfileIdSet = currentMembers
            .Where(member => !member.IsDeleted)
            .Where(member => member.StudentProfileId.HasValue)
            .Select(member => member.StudentProfileId!.Value)
            .ToHashSet();

        var currentUserIdSet = currentMembers
            .Where(member => !member.IsDeleted && !member.StudentProfileId.HasValue)
            .Select(member => member.UserId)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        var studentProfileIdsToAdd = requestedStudentProfileIds
            .Where(studentProfileId => !currentStudentProfileIdSet.Contains(studentProfileId))
            .ToList();

        var userIdsToAdd = requestedUserIds
            .Where(userId => !currentUserIdSet.Contains(userId))
            .ToList();

        if (studentProfileIdsToAdd.Count == 0 && userIdsToAdd.Count == 0)
        {
            await Context.SaveChangesAsync();
            return;
        }

        var studentsToAdd = await Context.StudentProfiles
            .AsNoTracking()
            .Where(student => studentProfileIdsToAdd.Contains(student.Id))
            .Select(student => new
            {
                StudentProfileId = student.Id,
                student.UserId,
                student.PortalCustomerUserId
            })
            .ToListAsync();

        var usersToAdd = studentsToAdd.Select(student => student.UserId)
            .Concat(studentsToAdd
                .Select(student => student.PortalCustomerUserId)
                .Where(userId => !string.IsNullOrWhiteSpace(userId))!)
            .Concat(userIdsToAdd)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var enrollmentsByUserId = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment => enrollment.CourseId == courseId && usersToAdd.Contains(enrollment.UserId))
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

        Context.CourseGroupMembers.AddRange(studentsToAdd.Select(student => new CourseGroupMember
        {
            CourseGroupId = courseGroupId,
            StudentProfileId = student.StudentProfileId,
            UserId = student.UserId,
            EnrollmentId = enrollmentsByUserId.GetValueOrDefault(student.UserId) ??
                           (string.IsNullOrWhiteSpace(student.PortalCustomerUserId)
                               ? null
                               : enrollmentsByUserId.GetValueOrDefault(student.PortalCustomerUserId)),
            IsActive = true,
            ImportedFromStudentGroup = false,
            ExcludedFromStudentGroupSync = false,
            ExcludedFromEnrollmentSync = false,
            Source = CourseGroupMemberSource.Manual
        }));

        Context.CourseGroupMembers.AddRange(userIdsToAdd.Select(userId => new CourseGroupMember
        {
            CourseGroupId = courseGroupId,
            UserId = userId,
            EnrollmentId = enrollmentsByUserId.GetValueOrDefault(userId),
            IsActive = true,
            ImportedFromStudentGroup = false,
            ExcludedFromStudentGroupSync = false,
            ExcludedFromEnrollmentSync = false,
            Source = CourseGroupMemberSource.Manual
        }));

        await Context.SaveChangesAsync();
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

    private async Task<(int? StudentProfileId, string UserId, int? EnrollmentId)> GetCourseGroupMemberTarget(
        int courseId,
        int? studentProfileId,
        string userId,
        int? enrollmentId)
    {
        if (studentProfileId.HasValue && studentProfileId.Value > 0)
        {
            var student = await Context.StudentProfiles
                .AsNoTracking()
                .Where(item => item.Id == studentProfileId.Value)
                .Select(item => new
                {
                    item.Id,
                    item.UserId
                })
                .FirstOrDefaultAsync();

            if (student is null)
            {
                throw new InvalidOperationException("Wybrany student nie istnieje.");
            }

            await ValidateCourseGroupMemberRequest(courseId, student.UserId, enrollmentId);
            return (student.Id, student.UserId, enrollmentId);
        }

        var normalizedUserId = NormalizeRequired(userId, "Uzytkownik jest wymagany.");
        await ValidateCourseGroupMemberRequest(courseId, normalizedUserId, enrollmentId);
        return (null, normalizedUserId, enrollmentId);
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
            var isLinkedStudentEnrollment = await Context.StudentProfiles
                .AsNoTracking()
                .AnyAsync(student => !student.IsDeleted &&
                                     student.UserId == userId &&
                                     student.PortalCustomerUserId == enrollment.UserId);

            if (!isLinkedStudentEnrollment)
            {
                throw new InvalidOperationException("Wybrany zapis nalezy do innego uzytkownika.");
            }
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

    private sealed class StudentGroupSyncItem
    {
        public int StudentProfileId { get; set; }
        public string UserId { get; set; } = string.Empty;
    }
}
