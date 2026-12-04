using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.StudyPlans;
using Sklep.Models.Paging;
using Sklep.Models.Requests.StudyPlans;

namespace Sklep.Infrastructure.Repositories;

public class StudyPlanRepository : BaseRepository, IStudyPlanRepository
{
    public StudyPlanRepository(SklepDbContext context) : base(context)
    {
    }

    public async Task<PagedResult<StudyPlanListItemDto>> GetStudyPlanListAsync(StudyPlanListQuery query)
    {
        query.Normalize();

        var filtered = ApplyStudyPlanListFilters(Context.StudyPlans.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var items = await ApplyStudyPlanListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(plan => new StudyPlanListItemDto
            {
                Id = plan.Id,
                Type = (int)plan.Type,
                TypeLabel = plan.Type == StudyPlanType.DegreeProgram ? "Kierunek" : "Sklep",
                Name = plan.Name,
                Code = plan.Code,
                IsActive = plan.IsActive,
                SemesterCount = plan.SemesterCount,
                BadgeLabel = plan.BadgeLabel
            })
            .ToListAsync();

        await AttachStudyPlanListCountsAsync(items);

        return PagedResult<StudyPlanListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private async Task AttachStudyPlanListCountsAsync(IList<StudyPlanListItemDto> items)
    {
        if (items.Count == 0)
        {
            return;
        }

        var ids = items.Select(item => item.Id).ToList();
        var studentCounts = await Context.StudentStudyPlans
            .AsNoTracking()
            .Where(assignment => ids.Contains(assignment.StudyPlanId))
            .GroupBy(assignment => assignment.StudyPlanId)
            .Select(group => new
            {
                StudyPlanId = group.Key,
                AssignedStudentsCount = group.Count()
            })
            .ToListAsync();

        var studentCountsById = studentCounts.ToDictionary(item => item.StudyPlanId);
        foreach (var item in items)
        {
            if (studentCountsById.TryGetValue(item.Id, out var studentCount))
            {
                item.AssignedStudentsCount = studentCount.AssignedStudentsCount;
            }
        }
    }

    public async Task<IList<StudyPlanListItemDto>> GetStudyPlanPickerItemsAsync()
    {
        return await Context.StudyPlans
            .AsNoTracking()
            .OrderBy(plan => plan.Name)
            .Select(plan => new StudyPlanListItemDto
            {
                Id = plan.Id,
                Type = (int)plan.Type,
                TypeLabel = plan.Type == StudyPlanType.DegreeProgram ? "Kierunek" : "Sklep",
                Name = plan.Name,
                Code = plan.Code,
                IsActive = plan.IsActive,
                SemesterCount = plan.SemesterCount,
                AssignedStudentsCount = 0,
                BadgeLabel = plan.BadgeLabel
            })
            .ToListAsync();
    }

    private static IQueryable<StudyPlan> ApplyStudyPlanListFilters(
        IQueryable<StudyPlan> plans,
        StudyPlanListQuery query)
    {
        if (query.Type is int type && Enum.IsDefined(typeof(StudyPlanType), type))
        {
            plans = plans.Where(plan => plan.Type == (StudyPlanType)type);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return plans;
        }

        return plans.Where(plan => plan.Name.Contains(search) || plan.Code.Contains(search));
    }

    private static IQueryable<StudyPlan> ApplyStudyPlanListSort(
        IQueryable<StudyPlan> plans,
        StudyPlanListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "name" => descending
                ? plans.OrderByDescending(plan => plan.Name)
                : plans.OrderBy(plan => plan.Name),
            "code" => descending
                ? plans.OrderByDescending(plan => plan.Code)
                : plans.OrderBy(plan => plan.Code),
            "type" => descending
                ? plans.OrderByDescending(plan => plan.Type)
                : plans.OrderBy(plan => plan.Type),
            "semestercount" => descending
                ? plans.OrderByDescending(plan => plan.SemesterCount)
                : plans.OrderBy(plan => plan.SemesterCount),
            _ => descending
                ? plans.OrderByDescending(plan => plan.Id)
                : plans.OrderBy(plan => plan.Id)
        };
    }

    public async Task<StudyPlanFormDto?> GetStudyPlanFormByIdAsync(int id)
    {
        var plan = await Context.StudyPlans
            .AsNoTracking()
            .Where(item => item.Id == id)
            .Select(item => new StudyPlanFormDto
            {
                Id = item.Id,
                Type = (int)item.Type,
                TypeLabel = item.Type == StudyPlanType.DegreeProgram ? "Kierunek" : "Sklep",
                Name = item.Name,
                Code = item.Code,
                IsActive = item.IsActive,
                SortOrder = item.SortOrder,
                SemesterCount = item.SemesterCount,
                BadgeLabel = item.BadgeLabel,
                UniversityId = item.UniversityId,
                UniversityName = item.University != null ? item.University.Name : string.Empty,
                FieldOfStudyId = item.FieldOfStudyId,
                FieldOfStudy = item.FieldOfStudy != null ? item.FieldOfStudy.Name : string.Empty,
                DeliveryModeId = item.DeliveryModeId,
                StudyForm = item.DeliveryMode != null ? item.DeliveryMode.Name : string.Empty,
                StudyTypeId = item.StudyTypeId,
                StudyType = item.StudyType != null ? item.StudyType.Name : string.Empty,
                StudyLanguageId = item.StudyLanguageId,
                Language = item.StudyLanguage != null ? item.StudyLanguage.Name : string.Empty,
                StudyYearsStart = item.StudyYearsStart,
                StudyYearsEnd = item.StudyYearsEnd,
                FirstSemesterType = (int)item.FirstSemesterType,
                FacultyId = item.FacultyId,
                FacultyName = item.Faculty != null ? item.Faculty.Name : string.Empty,
                AdvisorWorkerId = item.AdvisorWorkerId,
                AdvisorFullName = item.AdvisorWorker == null
                    ? string.Empty
                    : $"{item.AdvisorWorker.FirstName} {item.AdvisorWorker.LastName}".Trim()
            })
            .FirstOrDefaultAsync();

        if (plan is null)
        {
            return null;
        }

        var specializations = await Context.StudyPlanSpecializations
            .AsNoTracking()
            .Where(link => link.StudyPlanId == id)
            .Select(link => new
            {
                link.SpecializationId,
                Name = link.Specialization != null ? link.Specialization.Name : string.Empty
            })
            .ToListAsync();

        plan.SpecializationIds = specializations.Select(link => link.SpecializationId).ToList();
        plan.Specializations = string.Join(
            "\n",
            specializations.Select(link => link.Name).Where(name => name.Length > 0));

        return plan;
    }

    public async Task<IList<StudyPlanItemDto>?> GetStudyPlanSemesterItemsAsync(
        int studyPlanId,
        int semesterNumber)
    {
        var semesterId = await Context.StudyPlanSemesters
            .AsNoTracking()
            .Where(semester => semester.StudyPlanId == studyPlanId && semester.SemesterNumber == semesterNumber)
            .Select(semester => (int?)semester.Id)
            .FirstOrDefaultAsync();

        if (semesterId is null)
        {
            var planExists = await Context.StudyPlans.AsNoTracking().AnyAsync(plan => plan.Id == studyPlanId);
            return planExists ? new List<StudyPlanItemDto>() : null;
        }

        var items = await Context.StudyPlanItems
            .AsNoTracking()
            .Where(item => item.StudyPlanSemesterId == semesterId.Value)
            .OrderBy(item => item.SortOrder)
            .Select(item => new StudyPlanItemDto
            {
                Id = item.Id,
                SubjectId = item.SubjectId,
                SubjectCode = item.Subject != null ? item.Subject.Code : string.Empty,
                SubjectTitle = item.Subject != null ? item.Subject.Title : string.Empty,
                CourseId = item.CourseId,
                CourseTitle = item.Course != null && item.Course.Subject != null
                    ? item.Course.Subject.Title
                    : null,
                CourseSemesterId = item.Course != null ? item.Course.SemesterId : null,
                CourseSemesterName = item.Course != null && item.Course.Semester != null
                    ? item.Course.Semester.Name
                    : null,
                SortOrder = item.SortOrder,
                Language = item.Language,
                EctsOverride = item.EctsOverride,
                Ects = item.EctsOverride ?? (item.Subject != null ? item.Subject.Ects : null)
            })
            .ToListAsync();

        if (items.Count == 0)
        {
            return items;
        }

        var itemIds = items.Select(item => item.Id).ToList();
        var hours = await Context.StudyPlanItemHours
            .AsNoTracking()
            .Where(hour => itemIds.Contains(hour.StudyPlanItemId))
            .Select(hour => new
            {
                hour.StudyPlanItemId,
                Hour = new StudyPlanItemHourDto
                {
                    Id = hour.Id,
                    CourseDeliveryFormId = hour.CourseDeliveryFormId,
                    CourseDeliveryFormName = hour.CourseDeliveryForm != null
                        ? hour.CourseDeliveryForm.Name
                        : string.Empty,
                    Hours = hour.Hours
                }
            })
            .ToListAsync();

        var hoursByItemId = hours
            .GroupBy(hour => hour.StudyPlanItemId)
            .ToDictionary(group => group.Key, group => (IList<StudyPlanItemHourDto>)group.Select(item => item.Hour).ToList());

        foreach (var item in items)
        {
            if (hoursByItemId.TryGetValue(item.Id, out var itemHours))
            {
                item.Hours = itemHours;
            }
        }

        return items;
    }

    public async Task<IList<StudyPlanUnlockRuleDto>?> GetStudyPlanUnlockRulesAsync(int studyPlanId)
    {
        var planExists = await Context.StudyPlans.AsNoTracking().AnyAsync(plan => plan.Id == studyPlanId);
        if (!planExists)
        {
            return null;
        }

        return await Context.StudyPlanUnlockRules
            .AsNoTracking()
            .Where(rule => rule.StudyPlanId == studyPlanId)
            .Select(rule => new StudyPlanUnlockRuleDto
            {
                Id = rule.Id,
                CourseId = rule.CourseId,
                CourseTitle = rule.Course != null && rule.Course.Subject != null
                    ? rule.Course.Subject.Title
                    : string.Empty,
                CourseCode = rule.Course != null && rule.Course.Subject != null
                    ? rule.Course.Subject.Code
                    : string.Empty
            })
            .ToListAsync();
    }

    public async Task<PagedResult<StudyPlanStudentAssignmentDto>?> GetStudyPlanStudentsAsync(
        int studyPlanId,
        StudyPlanStudentListQuery query)
    {
        var planExists = await Context.StudyPlans
            .AsNoTracking()
            .AnyAsync(plan => plan.Id == studyPlanId);
        if (!planExists)
        {
            return null;
        }

        query.Normalize();

        var filtered = ApplyStudyPlanStudentSearch(
            Context.StudentStudyPlans.AsNoTracking().Where(assignment => assignment.StudyPlanId == studyPlanId),
            query.Search);
        var totalCount = await filtered.CountAsync();
        var items = await ProjectStudyPlanStudents(
                filtered
                    .OrderBy(assignment => assignment.StudentProfile!.LastName)
                    .ThenBy(assignment => assignment.StudentProfile!.FirstName)
                    .Skip(query.Skip)
                    .Take(query.PageSize))
            .ToListAsync();

        return PagedResult<StudyPlanStudentAssignmentDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<StudentStudyPlan> ApplyStudyPlanStudentSearch(
        IQueryable<StudentStudyPlan> assignments,
        string? searchValue)
    {
        var search = searchValue?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return assignments;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return assignments.Where(assignment =>
                assignment.StudentProfile != null &&
                ((assignment.StudentProfile.FirstName.StartsWith(firstToken) &&
                  assignment.StudentProfile.LastName.StartsWith(lastToken)) ||
                 (assignment.StudentProfile.FirstName.StartsWith(lastToken) &&
                  assignment.StudentProfile.LastName.StartsWith(firstToken)) ||
                 assignment.StudentProfile.StudentNumber.Contains(search)));
        }

        return assignments.Where(assignment =>
            assignment.StudentProfile != null &&
            (assignment.StudentProfile.LastName.StartsWith(search) ||
             assignment.StudentProfile.FirstName.StartsWith(search) ||
             assignment.StudentProfile.StudentNumber.Contains(search)));
    }

    private static IQueryable<StudyPlanStudentAssignmentDto> ProjectStudyPlanStudents(
        IQueryable<StudentStudyPlan> assignments)
    {
        return assignments.Select(assignment => new StudyPlanStudentAssignmentDto
        {
            StudentProfileId = assignment.StudentProfileId,
            StudentFullName = assignment.StudentProfile == null
                ? string.Empty
                : $"{assignment.StudentProfile.FirstName} {assignment.StudentProfile.LastName}".Trim(),
            StudentNumber = assignment.StudentProfile != null
                ? assignment.StudentProfile.StudentNumber
                : string.Empty,
            IsPrimary = assignment.IsPrimary,
            Source = (int)assignment.Source,
            SourceLabel = assignment.Source == StudentStudyPlanSource.Manual
                ? "Ręcznie"
                : assignment.Source == StudentStudyPlanSource.Group
                    ? assignment.StudentGroup != null
                        ? $"Grupa: {assignment.StudentGroup.Code}"
                        : "Grupa"
                    : "Zakup",
            SourceGroupId = assignment.StudentGroupId,
            SourceGroupCode = assignment.StudentGroup != null
                ? assignment.StudentGroup.Code
                : string.Empty,
            AssignedAt = assignment.AssignedAt
        });
    }

    public async Task<StudyPlanFormDto> CreateStudyPlanAsync(CreateStudyPlanRequest request)
    {
        ValidateBasicRequest(request.Name, request.Code, request.SemesterCount);

        var plan = new StudyPlan
        {
            Type = ParseStudyPlanType(request.Type),
            Name = request.Name.Trim(),
            Code = request.Code.Trim(),
            IsActive = request.IsActive,
            SortOrder = request.SortOrder,
            SemesterCount = request.SemesterCount,
            BadgeLabel = request.BadgeLabel.Trim(),
            UniversityId = request.UniversityId is > 0 ? request.UniversityId : null,
            FieldOfStudyId = request.FieldOfStudyId is > 0 ? request.FieldOfStudyId : null,
            DeliveryModeId = request.DeliveryModeId is > 0 ? request.DeliveryModeId : null,
            StudyTypeId = request.StudyTypeId is > 0 ? request.StudyTypeId : null,
            StudyLanguageId = request.StudyLanguageId is > 0 ? request.StudyLanguageId : null,
            StudyYearsStart = request.StudyYearsStart,
            StudyYearsEnd = request.StudyYearsEnd,
            FirstSemesterType = ParseSemesterType(request.FirstSemesterType),
            FacultyId = request.FacultyId is > 0 ? request.FacultyId : null,
            AdvisorWorkerId = request.AdvisorWorkerId is > 0 ? request.AdvisorWorkerId : null
        };

        Context.StudyPlans.Add(plan);
        await Context.SaveChangesAsync();
        await SyncSpecializationsAsync(plan.Id, request.SpecializationIds);
        await EnsureSemesterSlotsAsync(plan.Id, plan.SemesterCount);

        return await GetStudyPlanFormByIdAsync(plan.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego planu studiow.");
    }

    public async Task<StudyPlanFormDto?> UpdateStudyPlanAsync(UpdateStudyPlanRequest request)
    {
        ValidateBasicRequest(request.Name, request.Code, request.SemesterCount);

        var plan = await Context.StudyPlans
            .Include(item => item.Semesters)
            .Include(item => item.StudyPlanSpecializations)
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (plan is null)
        {
            return null;
        }

        plan.Type = ParseStudyPlanType(request.Type);
        plan.Name = request.Name.Trim();
        plan.Code = request.Code.Trim();
        plan.IsActive = request.IsActive;
        plan.SortOrder = request.SortOrder;
        plan.SemesterCount = request.SemesterCount;
        plan.BadgeLabel = request.BadgeLabel.Trim();
        plan.UniversityId = request.UniversityId is > 0 ? request.UniversityId : null;
        plan.FieldOfStudyId = request.FieldOfStudyId is > 0 ? request.FieldOfStudyId : null;
        plan.DeliveryModeId = request.DeliveryModeId is > 0 ? request.DeliveryModeId : null;
        plan.StudyTypeId = request.StudyTypeId is > 0 ? request.StudyTypeId : null;
        plan.StudyLanguageId = request.StudyLanguageId is > 0 ? request.StudyLanguageId : null;
        plan.StudyYearsStart = request.StudyYearsStart;
        plan.StudyYearsEnd = request.StudyYearsEnd;
        plan.FirstSemesterType = ParseSemesterType(request.FirstSemesterType);
        plan.FacultyId = request.FacultyId is > 0 ? request.FacultyId : null;
        plan.AdvisorWorkerId = request.AdvisorWorkerId is > 0 ? request.AdvisorWorkerId : null;

        await SyncSpecializationsAsync(plan.Id, request.SpecializationIds, plan.StudyPlanSpecializations.ToList());
        await Context.SaveChangesAsync();
        await EnsureSemesterSlotsAsync(plan.Id, plan.SemesterCount);

        return await GetStudyPlanFormByIdAsync(plan.Id);
    }

    public async Task DeleteStudyPlanAsync(int id)
    {
        var plan = await Context.StudyPlans.FirstOrDefaultAsync(item => item.Id == id);
        if (plan is null)
        {
            return;
        }

        Context.StudyPlans.Remove(plan);
        await Context.SaveChangesAsync();
    }

    public async Task<StudyPlanFormDto?> UpdateSemesterItemsAsync(UpdateStudyPlanSemesterItemsRequest request)
    {
        var semester = await Context.StudyPlanSemesters
            .Include(item => item.Items)
            .ThenInclude(item => item.Hours)
            .FirstOrDefaultAsync(item =>
                item.StudyPlanId == request.StudyPlanId &&
                item.SemesterNumber == request.SemesterNumber);

        if (semester is null)
        {
            return null;
        }

        foreach (var existingItem in semester.Items.ToList())
        {
            Context.StudyPlanItems.Remove(existingItem);
        }

        foreach (var itemRequest in request.Items.OrderBy(item => item.SortOrder))
        {
            var item = new StudyPlanItem
            {
                StudyPlanSemesterId = semester.Id,
                SubjectId = itemRequest.SubjectId,
                CourseId = itemRequest.CourseId,
                SortOrder = itemRequest.SortOrder,
                AssessmentType = string.Empty,
                Language = itemRequest.Language.Trim(),
                EctsOverride = itemRequest.EctsOverride,
                Hours = itemRequest.Hours
                    .Where(hour => hour.Hours > 0)
                    .Select(hour => new StudyPlanItemHour
                    {
                        CourseDeliveryFormId = hour.CourseDeliveryFormId,
                        Hours = hour.Hours
                    })
                    .ToList()
            };

            semester.Items.Add(item);
        }

        await Context.SaveChangesAsync();
        return await GetStudyPlanFormByIdAsync(request.StudyPlanId);
    }

    public async Task<StudyPlanFormDto?> UpdateUnlockRulesAsync(UpdateStudyPlanUnlockRulesRequest request)
    {
        var plan = await Context.StudyPlans
            .Include(item => item.UnlockRules)
            .FirstOrDefaultAsync(item => item.Id == request.StudyPlanId);

        if (plan is null)
        {
            return null;
        }

        foreach (var existingRule in plan.UnlockRules.ToList())
        {
            Context.StudyPlanUnlockRules.Remove(existingRule);
        }

        foreach (var courseId in request.CourseIds.Distinct())
        {
            plan.UnlockRules.Add(new StudyPlanUnlockRule
            {
                CourseId = courseId
            });
        }

        await Context.SaveChangesAsync();
        return await GetStudyPlanFormByIdAsync(request.StudyPlanId);
    }

    public async Task<AssignStudentsToStudyPlanResult> AssignStudentsAsync(AssignStudentsToStudyPlanRequest request)
    {
        var planExists = await Context.StudyPlans
            .AsNoTracking()
            .AnyAsync(item => item.Id == request.StudyPlanId);

        if (!planExists)
        {
            return new AssignStudentsToStudyPlanResult();
        }

        var studentIdsToAdd = (request.StudentProfileIds ?? [])
            .Where(studentId => studentId > 0)
            .Distinct()
            .ToList();
        var studentIdsToRemove = (request.RemovedStudentProfileIds ?? [])
            .Where(studentId => studentId > 0)
            .Distinct()
            .ToList();
        var newlyAssignedStudentProfileIds = new List<int>();

        if (studentIdsToAdd.Count > 0)
        {
            var existingAssignments = await Context.StudentStudyPlans
                .Where(assignment =>
                    assignment.StudyPlanId == request.StudyPlanId &&
                    studentIdsToAdd.Contains(assignment.StudentProfileId))
                .ToListAsync();
            var existingByStudentId = existingAssignments.ToDictionary(assignment => assignment.StudentProfileId);

            foreach (var studentId in studentIdsToAdd)
            {
                if (existingByStudentId.TryGetValue(studentId, out var assignment))
                {
                    if (assignment.Source == StudentStudyPlanSource.Manual)
                    {
                        assignment.IsDeleted = false;
                        assignment.IsPrimary = request.PrimaryStudentProfileId == studentId;
                    }

                    continue;
                }

                Context.StudentStudyPlans.Add(new StudentStudyPlan
                {
                    StudyPlanId = request.StudyPlanId,
                    StudentProfileId = studentId,
                    Source = StudentStudyPlanSource.Manual,
                    AssignedAt = DateTime.UtcNow,
                    IsPrimary = request.PrimaryStudentProfileId == studentId
                });
                newlyAssignedStudentProfileIds.Add(studentId);
            }
        }

        if (studentIdsToRemove.Count > 0)
        {
            var assignmentsToRemove = await Context.StudentStudyPlans
                .Where(assignment =>
                    assignment.StudyPlanId == request.StudyPlanId &&
                    assignment.Source == StudentStudyPlanSource.Manual &&
                    studentIdsToRemove.Contains(assignment.StudentProfileId))
                .ToListAsync();

            foreach (var assignment in assignmentsToRemove)
            {
                Context.StudentStudyPlans.Remove(assignment);
            }
        }

        if (request.PrimaryStudentProfileId.HasValue)
        {
            var otherPrimaryAssignments = await Context.StudentStudyPlans
                .Where(assignment =>
                    assignment.StudentProfileId == request.PrimaryStudentProfileId.Value &&
                    assignment.StudyPlanId != request.StudyPlanId)
                .ToListAsync();

            foreach (var assignment in otherPrimaryAssignments)
            {
                assignment.IsPrimary = false;
            }
        }

        await Context.SaveChangesAsync();
        return new AssignStudentsToStudyPlanResult
        {
            Plan = await GetStudyPlanFormByIdAsync(request.StudyPlanId),
            NewlyAssignedStudentProfileIds = newlyAssignedStudentProfileIds
        };
    }

    public async Task RemoveStudentAsync(int studyPlanId, int studentProfileId)
    {
        var assignment = await Context.StudentStudyPlans
            .FirstOrDefaultAsync(item =>
                item.StudyPlanId == studyPlanId &&
                item.StudentProfileId == studentProfileId);

        if (assignment is null || assignment.Source != StudentStudyPlanSource.Manual)
        {
            return;
        }

        Context.StudentStudyPlans.Remove(assignment);
        await Context.SaveChangesAsync();
    }

    private async Task EnsureSemesterSlotsAsync(int studyPlanId, int semesterCount)
    {
        var existingSemesters = await Context.StudyPlanSemesters
            .Where(semester => semester.StudyPlanId == studyPlanId)
            .ToListAsync();

        for (var semesterNumber = 1; semesterNumber <= semesterCount; semesterNumber++)
        {
            if (existingSemesters.All(semester => semester.SemesterNumber != semesterNumber))
            {
                Context.StudyPlanSemesters.Add(new StudyPlanSemester
                {
                    StudyPlanId = studyPlanId,
                    SemesterNumber = semesterNumber,
                    Name = $"Semestr {semesterNumber}"
                });
            }
        }

        foreach (var semester in existingSemesters.Where(semester => semester.SemesterNumber > semesterCount))
        {
            Context.StudyPlanSemesters.Remove(semester);
        }

        await Context.SaveChangesAsync();
    }

    private async Task SyncSpecializationsAsync(
        int studyPlanId,
        IList<int> specializationIds,
        IList<StudyPlanSpecialization>? existingLinks = null)
    {
        var normalizedIds = specializationIds.Where(id => id > 0).Distinct().ToList();
        existingLinks ??= await Context.StudyPlanSpecializations
            .Where(item => item.StudyPlanId == studyPlanId)
            .ToListAsync();

        foreach (var link in existingLinks.Where(item => !normalizedIds.Contains(item.SpecializationId)).ToList())
        {
            Context.StudyPlanSpecializations.Remove(link);
        }

        foreach (var specializationId in normalizedIds)
        {
            if (existingLinks.Any(item => item.SpecializationId == specializationId))
            {
                continue;
            }

            Context.StudyPlanSpecializations.Add(new StudyPlanSpecialization
            {
                StudyPlanId = studyPlanId,
                SpecializationId = specializationId,
            });
        }

        await Context.SaveChangesAsync();
    }

    private static void ValidateBasicRequest(string name, string code, int semesterCount)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new InvalidOperationException("Nazwa planu studiow jest wymagana.");
        }

        if (string.IsNullOrWhiteSpace(code))
        {
            throw new InvalidOperationException("Kod planu studiow jest wymagany.");
        }

        if (semesterCount < 1)
        {
            throw new InvalidOperationException("Liczba semestrow musi byc wieksza od zera.");
        }
    }

    private static StudyPlanType ParseStudyPlanType(int type)
    {
        return Enum.IsDefined(typeof(StudyPlanType), type)
            ? (StudyPlanType)type
            : StudyPlanType.DegreeProgram;
    }

    private static SemesterType ParseSemesterType(int type)
    {
        return Enum.IsDefined(typeof(SemesterType), type)
            ? (SemesterType)type
            : SemesterType.Winter;
    }
}
