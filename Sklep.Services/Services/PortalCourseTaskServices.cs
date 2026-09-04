using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Enrollments;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Services.Services;

public class PortalLecturerTaskService : IPortalLecturerTaskService
{
    private readonly IPortalLecturerTaskRepository _repository;

    public PortalLecturerTaskService(IPortalLecturerTaskRepository repository)
    {
        _repository = repository;
    }

    public Task<IList<LecturerCourseTaskListItemDto>> GetTasksAsync(string userId, int courseId, int deliveryId) =>
        _repository.GetTasksAsync(userId, courseId, deliveryId);

    public Task<LecturerCourseTaskDetailDto?> GetTaskDetailAsync(string userId, int courseId, int taskId) =>
        _repository.GetTaskDetailAsync(userId, courseId, taskId);

    public Task<LecturerCourseTaskDetailDto?> CreateTaskAsync(
        string userId,
        int courseId,
        CreateLecturerCourseTaskRequest request) =>
        _repository.CreateTaskAsync(userId, courseId, request);

    public Task<LecturerCourseTaskDetailDto?> UpdateTaskAsync(
        string userId,
        int courseId,
        UpdateLecturerCourseTaskRequest request) =>
        _repository.UpdateTaskAsync(userId, courseId, request);

    public Task<bool> DeleteTaskAsync(string userId, int courseId, int taskId) =>
        _repository.DeleteTaskAsync(userId, courseId, taskId);

    public Task<LecturerCourseTaskDetailDto?> UpdateTaskAttachmentAsync(
        string userId,
        int courseId,
        int taskId,
        string attachmentUrl,
        string attachmentFileName) =>
        _repository.UpdateTaskAttachmentAsync(userId, courseId, taskId, attachmentUrl, attachmentFileName);

    public Task<LecturerCourseTaskDetailDto?> RemoveTaskAttachmentAsync(string userId, int courseId, int taskId) =>
        _repository.RemoveTaskAttachmentAsync(userId, courseId, taskId);

    public Task<LecturerCourseTaskSubmissionsSummaryDto?> GetTaskSubmissionsAsync(
        string userId,
        int courseId,
        int taskId) =>
        _repository.GetTaskSubmissionsAsync(userId, courseId, taskId);

    public Task<LecturerCourseTaskSubmissionDetailDto?> GetTaskSubmissionDetailAsync(
        string userId,
        int courseId,
        int taskId,
        int submissionId) =>
        _repository.GetTaskSubmissionDetailAsync(userId, courseId, taskId, submissionId);

    public Task<LecturerCourseTaskSubmissionDetailDto?> GradeTaskSubmissionAsync(
        string userId,
        int courseId,
        int taskId,
        int submissionId,
        GradeLecturerCourseTaskSubmissionRequest request) =>
        _repository.GradeTaskSubmissionAsync(userId, courseId, taskId, submissionId, request);
}

public class PortalLecturerTestService : IPortalLecturerTestService
{
    private readonly IPortalLecturerTestRepository _repository;

    public PortalLecturerTestService(IPortalLecturerTestRepository repository)
    {
        _repository = repository;
    }

    public Task<PagedResult<LecturerCourseTestListItemDto>> GetAllTestsForLecturerUserAsync(
        string userId,
        int page = 1,
        int pageSize = 20) =>
        _repository.GetAllTestsForLecturerUserAsync(userId, page, pageSize);

    public Task<int> CountAllTestsForLecturerUserAsync(string userId) =>
        _repository.CountAllTestsForLecturerUserAsync(userId);

    public Task<IList<LecturerCourseTestListItemDto>> GetTestsForCourseAsync(string userId, int courseId) =>
        _repository.GetTestsForCourseAsync(userId, courseId);

    public Task<LecturerCourseTestDetailDto?> GetTestDetailAsync(string userId, int courseId, int testId) =>
        _repository.GetTestDetailAsync(userId, courseId, testId);

    public Task<LecturerCourseTestDetailDto?> CreateTestAsync(
        string userId,
        int courseId,
        CreateLecturerCourseTestRequest request) =>
        _repository.CreateTestAsync(userId, courseId, request);

    public Task<LecturerCourseTestDetailDto?> UpdateTestAsync(
        string userId,
        int courseId,
        UpdateLecturerCourseTestRequest request) =>
        _repository.UpdateTestAsync(userId, courseId, request);

    public Task<bool> DeleteTestAsync(string userId, int courseId, int testId) =>
        _repository.DeleteTestAsync(userId, courseId, testId);

    public Task<LecturerCourseTestDetailDto?> UpdateTestAttachmentAsync(
        string userId,
        int courseId,
        int testId,
        string attachmentUrl,
        string attachmentFileName) =>
        _repository.UpdateTestAttachmentAsync(userId, courseId, testId, attachmentUrl, attachmentFileName);

    public Task<LecturerCourseTestDetailDto?> RemoveTestAttachmentAsync(string userId, int courseId, int testId) =>
        _repository.RemoveTestAttachmentAsync(userId, courseId, testId);
}

public class PortalStudentTaskService : IPortalStudentTaskService
{
    private readonly IPortalStudentTaskRepository _repository;
    private readonly IPortalStudyPlanRepository _portalStudyPlanRepository;

    public PortalStudentTaskService(
        IPortalStudentTaskRepository repository,
        IPortalStudyPlanRepository portalStudyPlanRepository)
    {
        _repository = repository;
        _portalStudyPlanRepository = portalStudyPlanRepository;
    }

    public Task<IList<MyEnrollmentCourseTaskListItemDto>> GetTasksForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId) =>
        _repository.GetTasksForStudentUserAsync(studentUserId, courseId, deliveryId);

    public Task<MyEnrollmentCourseTaskDetailDto?> GetTaskDetailForStudentUserAsync(
        string studentUserId,
        int courseId,
        int taskId) =>
        _repository.GetTaskDetailForStudentUserAsync(studentUserId, courseId, taskId);

    public Task<IList<MyEnrollmentCourseTaskListItemDto>> GetAllTasksForStudentUserAsync(string studentUserId) =>
        _repository.GetAllTasksForStudentUserAsync(studentUserId);

    public async Task<MyEnrollmentCourseTaskListResultDto> GetGlobalTasksForStudentUserAsync(
        string studentUserId,
        int? studyPlanId = null,
        int? programSemesterNumber = null,
        int? academicSemesterId = null,
        string? tab = null,
        int? limit = null,
        int page = 1,
        int pageSize = 20)
    {
        HashSet<int>? courseIds = null;
        if (studyPlanId.HasValue && programSemesterNumber.HasValue)
        {
            courseIds = await _portalStudyPlanRepository.GetAccessibleCourseIdsForPlanAsync(
                studentUserId,
                studyPlanId.Value,
                programSemesterNumber.Value);
        }

        return await _repository.GetGlobalTasksForStudentUserAsync(
            studentUserId,
            courseIds,
            academicSemesterId,
            tab,
            limit,
            page,
            pageSize);
    }

    public Task<MyEnrollmentCourseTaskDetailDto?> SubmitTaskAsync(
        string studentUserId,
        int courseId,
        int taskId,
        SubmitStudentCourseTaskRequest request) =>
        _repository.SubmitTaskAsync(studentUserId, courseId, taskId, request);

    public Task<MyEnrollmentCourseTaskDetailDto?> AddSubmissionAttachmentAsync(
        string studentUserId,
        int courseId,
        int taskId,
        string attachmentUrl,
        string attachmentFileName) =>
        _repository.AddSubmissionAttachmentAsync(
            studentUserId,
            courseId,
            taskId,
            attachmentUrl,
            attachmentFileName);

    public Task<int?> GetOrCreateSubmissionIdAsync(string studentUserId, int courseId, int taskId) =>
        _repository.GetOrCreateSubmissionIdAsync(studentUserId, courseId, taskId);

    public Task<PagedResult<MyEnrollmentCourseTestListItemDto>> GetAllTestsForStudentUserAsync(
        string studentUserId,
        int page = 1,
        int pageSize = 20) =>
        _repository.GetAllTestsForStudentUserAsync(studentUserId, page, pageSize);

    public Task<int> CountAllTestsForStudentUserAsync(string studentUserId) =>
        _repository.CountAllTestsForStudentUserAsync(studentUserId);

    public Task<IList<MyEnrollmentCourseTestListItemDto>> GetTestsForStudentUserAsync(
        string studentUserId,
        int courseId) =>
        _repository.GetTestsForStudentUserAsync(studentUserId, courseId);

    public Task<MyEnrollmentCourseTestDetailDto?> GetTestDetailForStudentUserAsync(
        string studentUserId,
        int courseId,
        int testId) =>
        _repository.GetTestDetailForStudentUserAsync(studentUserId, courseId, testId);
}
