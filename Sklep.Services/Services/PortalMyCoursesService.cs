using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Services.Services;

public class PortalMyCoursesService : IPortalMyCoursesService
{
    private readonly IEnrollmentRepository _enrollmentRepository;
    private readonly IPortalStudyPlanRepository _portalStudyPlanRepository;

    public PortalMyCoursesService(
        IEnrollmentRepository enrollmentRepository,
        IPortalStudyPlanRepository portalStudyPlanRepository)
    {
        _enrollmentRepository = enrollmentRepository;
        _portalStudyPlanRepository = portalStudyPlanRepository;
    }

    public async Task<IList<MyEnrollmentCourseListItemDto>> GetMyCoursesForStudentUserAsync(
        string studentUserId,
        string? source = null,
        int? studyPlanId = null,
        int? programSemesterNumber = null,
        int? academicSemesterId = null)
    {
        if (string.Equals(source, "shop", StringComparison.OrdinalIgnoreCase))
        {
            return await _enrollmentRepository.GetMyCoursesForStudentUserAsync(
                studentUserId,
                studyPlanCourseIds: null,
                academicSemesterId: academicSemesterId,
                shopOnly: true);
        }

        HashSet<int>? studyPlanCourseIds = null;
        if (studyPlanId.HasValue && programSemesterNumber.HasValue)
        {
            studyPlanCourseIds = await _portalStudyPlanRepository.GetAccessibleCourseIdsForPlanAsync(
                studentUserId,
                studyPlanId.Value,
                programSemesterNumber.Value);
        }

        return await _enrollmentRepository.GetMyCoursesForStudentUserAsync(
            studentUserId,
            studyPlanCourseIds,
            academicSemesterId: null,
            shopOnly: false);
    }

    public async Task<MyCoursesContextDto> GetMyCoursesContextAsync(string studentUserId, int? studyPlanId = null)
    {
        var allPlans = await _portalStudyPlanRepository.GetMyStudyPlansAsync(studentUserId);
        var degreePlans = allPlans
            .Where(plan => plan.Type == 1)
            .ToList();

        var defaultProgramSemesterNumber = await _portalStudyPlanRepository.GetDefaultProgramSemesterNumberAsync(studentUserId);
        var selectedPlanId = studyPlanId ?? degreePlans.FirstOrDefault(plan => plan.IsPrimary)?.Id ?? degreePlans.FirstOrDefault()?.Id;

        IList<MyProgramSemesterListItemDto> programSemesters = Array.Empty<MyProgramSemesterListItemDto>();
        if (selectedPlanId.HasValue)
        {
            programSemesters = await _portalStudyPlanRepository.GetProgramSemestersForPlanAsync(
                studentUserId,
                selectedPlanId.Value);
        }

        if (defaultProgramSemesterNumber.HasValue &&
            programSemesters.All(semester => semester.SemesterNumber != defaultProgramSemesterNumber.Value))
        {
            defaultProgramSemesterNumber = programSemesters.FirstOrDefault()?.SemesterNumber;
        }

        var shopAcademicSemesters = await _enrollmentRepository.GetShopAcademicSemestersForStudentUserAsync(studentUserId);
        var academicSemesters = await _enrollmentRepository.GetMyAcademicSemestersForStudentUserAsync(studentUserId);
        var planCardContext = selectedPlanId.HasValue
            ? await _portalStudyPlanRepository.GetMyStudyPlanCardContextAsync(studentUserId, selectedPlanId.Value)
            : (FieldOfStudy: string.Empty, Specializations: string.Empty);

        return new MyCoursesContextDto
        {
            StudyPlans = degreePlans,
            DefaultProgramSemesterNumber = defaultProgramSemesterNumber,
            ProgramSemesters = programSemesters,
            ShopAcademicSemesters = shopAcademicSemesters,
            DefaultShopAcademicSemesterId = AcademicSemesterDefaults.ResolveDefaultId(shopAcademicSemesters),
            AcademicSemesters = academicSemesters,
            DefaultAcademicSemesterId = AcademicSemesterDefaults.ResolveDefaultId(academicSemesters),
            SelectedPlanFieldOfStudy = planCardContext.FieldOfStudy,
            SelectedPlanSpecializations = planCardContext.Specializations
        };
    }

    public async Task<int> CountMyProgramCoursesAsync(string studentUserId)
    {
        var academicSemesters = await _enrollmentRepository.GetMyAcademicSemestersForStudentUserAsync(studentUserId);
        var academicSemesterId = AcademicSemesterDefaults.ResolveDefaultId(academicSemesters);
        if (academicSemesterId is null)
        {
            return 0;
        }

        // Current academic semester; exclude CourseStatus.Completed (Zakończone = 5).
        const int completedCourseStatus = 5;
        var courses = await GetMyCoursesForStudentUserAsync(
            studentUserId,
            academicSemesterId: academicSemesterId);
        return courses.Count(course => course.CourseStatus != completedCourseStatus);
    }

    public Task<MyEnrollmentCourseDetailDto?> GetMyCourseDetailForStudentUserAsync(
        string studentUserId,
        int courseId)
    {
        return _enrollmentRepository.GetMyCourseDetailForStudentUserAsync(studentUserId, courseId);
    }
}
