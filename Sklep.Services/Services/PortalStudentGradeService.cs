using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Services.Services;

public class PortalStudentGradeService : IPortalStudentGradeService
{
    private readonly IPortalStudentGradeRepository _portalStudentGradeRepository;
    private readonly IPortalStudyPlanRepository _portalStudyPlanRepository;

    public PortalStudentGradeService(
        IPortalStudentGradeRepository portalStudentGradeRepository,
        IPortalStudyPlanRepository portalStudyPlanRepository)
    {
        _portalStudentGradeRepository = portalStudentGradeRepository;
        _portalStudyPlanRepository = portalStudyPlanRepository;
    }

    public Task<MyEnrollmentGradesDto?> GetGradesForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId) =>
        _portalStudentGradeRepository.GetGradesForStudentUserAsync(studentUserId, courseId, deliveryId);

    public Task<MyEnrollmentGradeStatsDto> GetGradeStatsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId) =>
        _portalStudentGradeRepository.GetGradeStatsForStudentUserAsync(studentUserId, courseId, deliveryId);

    public async Task<IList<MyEnrollmentFinalGradeListItemDto>> GetFinalGradesForStudentUserAsync(
        string studentUserId,
        int? studyPlanId = null,
        int? programSemesterNumber = null)
    {
        if (!studyPlanId.HasValue)
        {
            return Array.Empty<MyEnrollmentFinalGradeListItemDto>();
        }

        HashSet<int> courseIds;
        if (programSemesterNumber.HasValue)
        {
            courseIds = await _portalStudyPlanRepository.GetAccessibleCourseIdsForPlanAsync(
                studentUserId,
                studyPlanId.Value,
                programSemesterNumber.Value);
        }
        else
        {
            courseIds = await _portalStudyPlanRepository.GetAllAccessibleCourseIdsForPlanAsync(
                studentUserId,
                studyPlanId.Value);
        }

        var grades = await _portalStudentGradeRepository.GetFinalGradesForStudentUserAsync(
            studentUserId,
            courseIds);

        if (programSemesterNumber.HasValue)
        {
            foreach (var grade in grades)
            {
                grade.ProgramSemesterNumber = programSemesterNumber.Value;
            }
        }

        return grades;
    }

    public Task<int> CountIssuedFinalGradesForStudentUserAsync(string studentUserId) =>
        _portalStudentGradeRepository.CountIssuedFinalGradesForStudentUserAsync(studentUserId);

    public async Task<MyEnrollmentFinalGradesPlanSummaryDto?> GetFinalGradesPlanSummaryForStudentUserAsync(
        string studentUserId,
        int studyPlanId)
    {
        var programSemesters = await _portalStudyPlanRepository.GetProgramSemestersForPlanAsync(
            studentUserId,
            studyPlanId);

        if (programSemesters.Count == 0)
        {
            return new MyEnrollmentFinalGradesPlanSummaryDto();
        }

        var allGrades = new List<MyEnrollmentFinalGradeListItemDto>();
        var semesterGroups = new List<MyEnrollmentFinalGradesPlanSemesterGroupDto>();

        foreach (var programSemester in programSemesters.OrderBy(semester => semester.SemesterNumber))
        {
            var courseIds = await _portalStudyPlanRepository.GetAccessibleCourseIdsForPlanAsync(
                studentUserId,
                studyPlanId,
                programSemester.SemesterNumber);

            var grades = await _portalStudentGradeRepository.GetFinalGradesForStudentUserAsync(
                studentUserId,
                courseIds);

            foreach (var grade in grades)
            {
                grade.ProgramSemesterNumber = programSemester.SemesterNumber;
            }

            var label = !string.IsNullOrWhiteSpace(programSemester.Label)
                ? programSemester.Label
                : $"Semestr {programSemester.SemesterNumber}";

            semesterGroups.Add(new MyEnrollmentFinalGradesPlanSemesterGroupDto
            {
                ProgramSemesterNumber = programSemester.SemesterNumber,
                Label = label,
                TotalEcts = grades.Sum(grade => grade.SubjectEcts ?? 0),
                Grades = grades
                    .OrderBy(grade => grade.CourseTitle)
                    .ToList()
            });

            allGrades.AddRange(grades);
        }

        var planGradesForGpa = allGrades
            .GroupBy(grade => grade.CourseId)
            .Select(group => group.First())
            .ToList();

        return new MyEnrollmentFinalGradesPlanSummaryDto
        {
            OverallGpa = CalculateWeightedGpa(planGradesForGpa),
            AcademicSemesterAverages = planGradesForGpa
                .Where(grade => !string.IsNullOrWhiteSpace(grade.SemesterName))
                .GroupBy(grade => grade.SemesterName)
                .Select(group => new MyEnrollmentFinalGradesAcademicSemesterAverageDto
                {
                    SemesterName = group.Key,
                    Gpa = CalculateWeightedGpa(group)
                })
                .OrderByDescending(item => item.SemesterName)
                .ToList(),
            Semesters = semesterGroups
        };
    }

    private static decimal? CalculateWeightedGpa(IEnumerable<MyEnrollmentFinalGradeListItemDto> grades)
    {
        decimal weightedSum = 0;
        decimal totalEcts = 0;

        foreach (var grade in grades.Where(item =>
                     item.IsIssued &&
                     item.FinalGradeValue.HasValue &&
                     item.SubjectEcts is > 0))
        {
            weightedSum += grade.FinalGradeValue!.Value * grade.SubjectEcts!.Value;
            totalEcts += grade.SubjectEcts!.Value;
        }

        if (totalEcts <= 0)
        {
            return null;
        }

        return Math.Round(weightedSum / totalEcts, 2);
    }
}
