using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.StudyPlans;
using Sklep.Models.Requests.StudyPlans;

namespace Sklep.Infrastructure.Repositories;

public class StudyPlanRepository : BaseRepository, IStudyPlanRepository
{
    public StudyPlanRepository(SklepDbContext context) : base(context)
    {
    }

    public async Task<IList<StudyPlanListItemDto>> GetStudyPlanListAsync()
    {
        return await Context.StudyPlans
            .AsNoTracking()
            .OrderBy(plan => plan.SortOrder)
            .ThenBy(plan => plan.Name)
            .Select(plan => new StudyPlanListItemDto
            {
                Id = plan.Id,
                Type = (int)plan.Type,
                TypeLabel = plan.Type == StudyPlanType.DegreeProgram ? "Kierunek" : "Sklep",
                Name = plan.Name,
                Code = plan.Code,
                IsActive = plan.IsActive,
                SemesterCount = plan.SemesterCount,
                AssignedStudentsCount = plan.StudentStudyPlans.Count(assignment => !assignment.IsDeleted),
                BadgeLabel = plan.BadgeLabel
            })
            .ToListAsync();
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
                SpecializationIds = item.StudyPlanSpecializations
                    .Select(link => link.SpecializationId)
                    .ToList(),
                Specializations = string.Join(
                    "\n",
                    item.StudyPlanSpecializations
                        .Where(link => link.Specialization != null)
                        .Select(link => link.Specialization!.Name)),
                AdvisorWorkerId = item.AdvisorWorkerId,
                AdvisorFullName = item.AdvisorWorker == null
                    ? string.Empty
                    : $"{item.AdvisorWorker.FirstName} {item.AdvisorWorker.LastName}".Trim(),
                Semesters = item.Semesters
                    .OrderBy(semester => semester.SemesterNumber)
                    .Select(semester => new StudyPlanSemesterDto
                    {
                        Id = semester.Id,
                        SemesterNumber = semester.SemesterNumber,
                        Name = semester.Name,
                        Items = semester.Items
                            .OrderBy(planItem => planItem.SortOrder)
                            .Select(planItem => new StudyPlanItemDto
                            {
                                Id = planItem.Id,
                                SubjectId = planItem.SubjectId,
                                SubjectCode = planItem.Subject != null ? planItem.Subject.Code : string.Empty,
                                SubjectTitle = planItem.Subject != null ? planItem.Subject.Title : string.Empty,
                                CourseId = planItem.CourseId,
                                CourseTitle = planItem.Course != null && planItem.Course.Subject != null
                                    ? planItem.Course.Subject.Title
                                    : null,
                                SortOrder = planItem.SortOrder,
                                Language = planItem.Language,
                                EctsOverride = planItem.EctsOverride,
                                Ects = planItem.EctsOverride ?? (planItem.Subject != null ? planItem.Subject.Ects : null),
                                Hours = planItem.Hours
                                    .Select(hour => new StudyPlanItemHourDto
                                    {
                                        Id = hour.Id,
                                        CourseDeliveryFormId = hour.CourseDeliveryFormId,
                                        CourseDeliveryFormName = hour.CourseDeliveryForm != null
                                            ? hour.CourseDeliveryForm.Name
                                            : string.Empty,
                                        Hours = hour.Hours
                                    })
                                    .ToList()
                            })
                            .ToList()
                    })
                    .ToList(),
                UnlockRules = item.UnlockRules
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
                    .ToList(),
                Students = item.StudentStudyPlans
                    .OrderBy(assignment => assignment.StudentProfile!.LastName)
                    .Select(assignment => new StudyPlanStudentAssignmentDto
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
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();

        return plan;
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

    public async Task<StudyPlanFormDto?> AssignStudentsAsync(AssignStudentsToStudyPlanRequest request)
    {
        var plan = await Context.StudyPlans
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == request.StudyPlanId);

        if (plan is null)
        {
            return null;
        }

        var studentIds = request.StudentProfileIds.Distinct().ToList();
        var existingAssignments = await Context.StudentStudyPlans
            .Where(assignment => assignment.StudyPlanId == request.StudyPlanId)
            .ToListAsync();

        foreach (var assignment in existingAssignments
                     .Where(assignment =>
                         assignment.Source == StudentStudyPlanSource.Manual &&
                         !studentIds.Contains(assignment.StudentProfileId)))
        {
            Context.StudentStudyPlans.Remove(assignment);
        }

        foreach (var studentId in studentIds)
        {
            var assignment = existingAssignments.FirstOrDefault(item => item.StudentProfileId == studentId);
            if (assignment is null)
            {
                Context.StudentStudyPlans.Add(new StudentStudyPlan
                {
                    StudyPlanId = request.StudyPlanId,
                    StudentProfileId = studentId,
                    Source = StudentStudyPlanSource.Manual,
                    AssignedAt = DateTime.UtcNow,
                    IsPrimary = request.PrimaryStudentProfileId == studentId
                });
            }
            else if (assignment.Source == StudentStudyPlanSource.Manual)
            {
                assignment.IsPrimary = request.PrimaryStudentProfileId == studentId;
                assignment.IsDeleted = false;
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
        return await GetStudyPlanFormByIdAsync(request.StudyPlanId);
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
