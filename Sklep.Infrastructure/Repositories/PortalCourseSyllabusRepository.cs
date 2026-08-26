using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models;
using Sklep.Models.DTO.Syllabus;
using Sklep.Models.Requests.Syllabus;
using Sklep.Models.Syllabus;

namespace Sklep.Infrastructure.Repositories;

public class PortalCourseSyllabusRepository : BaseRepository, IPortalCourseSyllabusRepository
{
    private readonly IPortalStudentGradeRepository _studentGradeRepository;
    private readonly IPortalLecturerGradeRepository _lecturerGradeRepository;

    public PortalCourseSyllabusRepository(
        SklepDbContext context,
        IPortalStudentGradeRepository studentGradeRepository,
        IPortalLecturerGradeRepository lecturerGradeRepository) : base(context)
    {
        _studentGradeRepository = studentGradeRepository;
        _lecturerGradeRepository = lecturerGradeRepository;
    }

    public async Task<CourseSyllabusDto?> GetForStudentAsync(string userId, int courseId)
    {
        if (!await _studentGradeRepository.StudentHasAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        return await BuildDtoAsync(courseId, includeEmptySections: false, canEdit: false);
    }

    public async Task<CourseSyllabusDto?> GetForLecturerAsync(string userId, int courseId)
    {
        if (!await _lecturerGradeRepository.LecturerHasAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var canEdit = await IsMainLecturerAsync(userId, courseId);
        return await BuildDtoAsync(courseId, includeEmptySections: canEdit, canEdit);
    }

    public async Task<CourseSyllabusDto?> SaveForLecturerAsync(
        string userId,
        int courseId,
        SaveCourseSyllabusRequest request)
    {
        if (!await _lecturerGradeRepository.LecturerHasAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        if (!await IsMainLecturerAsync(userId, courseId))
        {
            throw new UnauthorizedAccessException("Sylabus może uzupełnić wyłącznie główny prowadzący kursu.");
        }

        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        var syllabus = await Context.CourseSyllabi
            .Include(item => item.Sections)
            .FirstOrDefaultAsync(item => item.CourseId == courseId);

        if (syllabus is null)
        {
            syllabus = new CourseSyllabus
            {
                CourseId = courseId
            };
            Context.CourseSyllabi.Add(syllabus);
        }

        syllabus.CreditForm = (request.CreditForm ?? string.Empty).Trim();
        syllabus.UpdatedAt = DateTime.UtcNow;
        syllabus.UpdatedByLecturerId = lecturerId;

        var definitions = await Context.SyllabusSectionDefinitions
            .AsNoTracking()
            .Where(item => item.IsEnabled)
            .ToListAsync();
        var definitionIds = definitions.Select(item => item.Id).ToHashSet();
        var contentByDefinition = (request.Sections ?? [])
            .Where(section => definitionIds.Contains(section.DefinitionId))
            .GroupBy(section => section.DefinitionId)
            .ToDictionary(group => group.Key, group => SerializeContent(group.Last().Content));

        foreach (var definition in definitions)
        {
            var json = contentByDefinition.TryGetValue(definition.Id, out var content)
                ? content
                : "{}";

            var existing = syllabus.Sections.FirstOrDefault(section =>
                !section.IsDeleted && section.SectionDefinitionId == definition.Id);

            if (existing is null)
            {
                syllabus.Sections.Add(new CourseSyllabusSection
                {
                    SectionDefinitionId = definition.Id,
                    ContentJson = json
                });
                continue;
            }

            existing.ContentJson = json;
        }

        await Context.SaveChangesAsync();
        return await BuildDtoAsync(courseId, includeEmptySections: true, canEdit: true);
    }

    private async Task<CourseSyllabusDto?> BuildDtoAsync(int courseId, bool includeEmptySections, bool canEdit)
    {
        var course = await Context.Courses
            .AsNoTracking()
            .Where(item => item.Id == courseId)
            .Select(item => new
            {
                item.Id,
                item.Code,
                Title = item.Subject == null ? string.Empty : item.Subject.Title,
                Ects = item.Subject == null ? null : item.Subject.Ects,
                item.TotalDurationMinutes,
                CreditForm = item.Syllabus == null ? string.Empty : item.Syllabus.CreditForm,
                UpdatedAt = item.Syllabus == null ? (DateTime?)null : item.Syllabus.UpdatedAt
            })
            .FirstOrDefaultAsync();

        if (course is null)
        {
            return null;
        }

        var durationHours = LessonHourConstants.ToLessonHours(course.TotalDurationMinutes);
        var definitions = await Context.SyllabusSectionDefinitions
            .AsNoTracking()
            .Where(item => item.IsEnabled)
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Id)
            .ToListAsync();

        var storedSections = await Context.CourseSyllabusSections
            .AsNoTracking()
            .Where(section => section.CourseSyllabus != null && section.CourseSyllabus.CourseId == courseId)
            .Select(section => new { section.SectionDefinitionId, section.ContentJson })
            .ToListAsync();
        var storedByDefinition = storedSections
            .GroupBy(section => section.SectionDefinitionId)
            .ToDictionary(group => group.Key, group => group.Last().ContentJson);

        var hasStoredContent = definitions.Any(definition =>
            storedByDefinition.TryGetValue(definition.Id, out var storedJson) &&
            SyllabusContentRules.HasMeaningfulContent(definition.Kind, storedJson));

        var gradingScale = await Context.GradingScaleBands
            .AsNoTracking()
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.PointsFrom)
            .Select(item => new GradingScaleBandDto
            {
                Id = item.Id,
                PointsFrom = item.PointsFrom,
                PointsTo = item.PointsTo,
                GradeValue = item.GradeValue,
                ShortLabel = item.ShortLabel,
                EctsEquivalent = item.EctsEquivalent,
                NluEquivalent = item.NluEquivalent,
                SortOrder = item.SortOrder
            })
            .ToListAsync();

        var defaultRules = await Context.SyllabusDefaultRules
            .AsNoTracking()
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Id)
            .Select(item => item.Text)
            .ToListAsync();

        var prefillEcts = includeEmptySections
            ? BuildEctsPrefill(course.Code, course.Title, course.Ects, durationHours)
            : null;
        var prefillAssessment = includeEmptySections
            ? await BuildAssessmentPrefillAsync(courseId, defaultRules)
            : null;

        var sections = new List<CourseSyllabusSectionDto>();
        foreach (var definition in definitions)
        {
            storedByDefinition.TryGetValue(definition.Id, out var json);
            json ??= "{}";
            var hasContent = SyllabusContentRules.HasMeaningfulContent(definition.Kind, json);

            if (!hasContent && includeEmptySections)
            {
                json = definition.Kind switch
                {
                    SyllabusSectionKind.EctsBreakdown => SyllabusJson.Serialize(prefillEcts),
                    SyllabusSectionKind.Assessment => SyllabusJson.Serialize(prefillAssessment),
                    _ => json
                };
            }

            if (!includeEmptySections && !hasContent)
            {
                continue;
            }

            sections.Add(new CourseSyllabusSectionDto
            {
                DefinitionId = definition.Id,
                Key = definition.Key,
                Title = definition.Title,
                Kind = definition.Kind,
                IsSystem = definition.IsSystem,
                SortOrder = definition.SortOrder,
                Content = ParseContent(definition.Kind, json)
            });
        }

        return new CourseSyllabusDto
        {
            CourseId = course.Id,
            Code = course.Code,
            Title = course.Title,
            Ects = course.Ects,
            DurationHours = durationHours,
            CreditForm = course.CreditForm,
            CanEdit = canEdit,
            HasContent = hasStoredContent,
            UpdatedAt = course.UpdatedAt,
            GradingScale = gradingScale,
            DefaultRules = defaultRules,
            Sections = sections
        };
    }

    private async Task<SyllabusAssessmentContent> BuildAssessmentPrefillAsync(
        int courseId,
        IList<string> defaultRules)
    {
        var components = await Context.CourseGradeComponents
            .AsNoTracking()
            .Where(component => component.CourseId == courseId)
            .OrderBy(component => component.SortOrder)
            .Select(component => new
            {
                FormName = component.CourseDelivery != null && component.CourseDelivery.CourseDeliveryForm != null
                    ? component.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                component.Title,
                component.MaxPoints
            })
            .ToListAsync();

        return new SyllabusAssessmentContent
        {
            CreditForm = string.Empty,
            PointRows = components
                .Select(component => new SyllabusPointRow
                {
                    ClassesType = component.FormName,
                    Technique = string.Empty,
                    Description = component.Title,
                    Points = component.MaxPoints
                })
                .ToList(),
            Rules = defaultRules.ToList()
        };
    }

    private static SyllabusEctsContent BuildEctsPrefill(
        string code,
        string title,
        int? ects,
        decimal contactHours)
    {
        var ownWork = Math.Max(0, (ects ?? 0) * 25m - contactHours);
        const decimal consultations = 15m;

        return new SyllabusEctsContent
        {
            ModuleLabel = string.IsNullOrWhiteSpace(code) ? title : $"({code}) {title}".Trim(),
            Rows =
            [
                new SyllabusEctsRow
                {
                    Activity = "Godziny zajęć z prowadzącym (według planu studiów)",
                    Hours = decimal.Round(contactHours, 2)
                },
                new SyllabusEctsRow
                {
                    Activity = "Praca własna studenta",
                    Hours = decimal.Round(ownWork, 2)
                },
                new SyllabusEctsRow
                {
                    Activity = "Konsultacje i egzamin",
                    Hours = consultations
                }
            ],
            Notes =
                "Praca własna studenta obejmuje studiowanie literatury, przygotowanie do zajęć praktycznych, realizację zadań i przygotowanie do egzaminu."
        };
    }

    private async Task<bool> IsMainLecturerAsync(string userId, int courseId)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null)
        {
            return false;
        }

        return await Context.Courses
            .AsNoTracking()
            .AnyAsync(course => course.Id == courseId && course.MainLecturerId == lecturerId);
    }

    private async Task<int?> GetLecturerIdByUserIdAsync(string userId) =>
        await Context.Workers
            .AsNoTracking()
            .Where(worker =>
                !worker.IsDeleted &&
                worker.UserId == userId &&
                worker.LecturerProfile != null &&
                !worker.LecturerProfile.IsDeleted)
            .Select(worker => (int?)worker.LecturerProfile!.Id)
            .FirstOrDefaultAsync();

    private static string SerializeContent(object? content)
    {
        if (content is null)
        {
            return "{}";
        }

        if (content is JsonElement element)
        {
            return element.ValueKind is JsonValueKind.Null or JsonValueKind.Undefined
                ? "{}"
                : element.GetRawText();
        }

        return SyllabusJson.Serialize(content);
    }

    private static object? ParseContent(SyllabusSectionKind kind, string json) =>
        kind switch
        {
            SyllabusSectionKind.EctsBreakdown => SyllabusJson.Deserialize<SyllabusEctsContent>(json),
            SyllabusSectionKind.RichText or SyllabusSectionKind.CustomRichText =>
                SyllabusJson.Deserialize<SyllabusRichTextContent>(json),
            SyllabusSectionKind.LiteratureList => SyllabusJson.Deserialize<SyllabusLiteratureContent>(json),
            SyllabusSectionKind.LearningOutcomes => SyllabusJson.Deserialize<SyllabusOutcomesContent>(json),
            SyllabusSectionKind.ProgramContent => SyllabusJson.Deserialize<SyllabusProgramContent>(json),
            SyllabusSectionKind.TeachingMethods => SyllabusJson.Deserialize<SyllabusTeachingMethodsContent>(json),
            SyllabusSectionKind.TeachingTools => SyllabusJson.Deserialize<SyllabusTeachingToolsContent>(json),
            SyllabusSectionKind.Assessment => SyllabusJson.Deserialize<SyllabusAssessmentContent>(json),
            _ => SyllabusJson.Deserialize<JsonElement>(json)
        };
}
