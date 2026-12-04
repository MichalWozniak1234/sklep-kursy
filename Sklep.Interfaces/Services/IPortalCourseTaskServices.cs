using Sklep.Models.DTO.Enrollments;
using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Enrollments;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Interfaces.Services;

public interface IPortalLecturerTaskService
{
    Task<IList<LecturerCourseTaskListItemDto>> GetTasksAsync(string userId, int courseId, int deliveryId);

    Task<LecturerCourseTaskDetailDto?> GetTaskDetailAsync(string userId, int courseId, int taskId);

    Task<LecturerCourseTaskDetailDto?> CreateTaskAsync(
        string userId,
        int courseId,
        CreateLecturerCourseTaskRequest request);

    Task<LecturerCourseTaskDetailDto?> UpdateTaskAsync(
        string userId,
        int courseId,
        UpdateLecturerCourseTaskRequest request);

    Task<bool> DeleteTaskAsync(string userId, int courseId, int taskId);

    Task<LecturerCourseTaskDetailDto?> UpdateTaskAttachmentAsync(
        string userId,
        int courseId,
        int taskId,
        string attachmentUrl,
        string attachmentFileName);

    Task<LecturerCourseTaskDetailDto?> RemoveTaskAttachmentAsync(string userId, int courseId, int taskId);

    Task<LecturerCourseTaskSubmissionsSummaryDto?> GetTaskSubmissionsAsync(string userId, int courseId, int taskId);

    Task<LecturerCourseTaskSubmissionDetailDto?> GetTaskSubmissionDetailAsync(
        string userId,
        int courseId,
        int taskId,
        int submissionId);

    Task<LecturerCourseTaskSubmissionDetailDto?> GradeTaskSubmissionAsync(
        string userId,
        int courseId,
        int taskId,
        int submissionId,
        GradeLecturerCourseTaskSubmissionRequest request);
}

public interface IPortalLecturerTestService
{
    Task<PagedResult<LecturerCourseTestListItemDto>> GetAllTestsForLecturerUserAsync(
        string userId,
        int page = 1,
        int pageSize = 20);

    Task<int> CountAllTestsForLecturerUserAsync(string userId);

    Task<IList<LecturerCourseTestListItemDto>> GetTestsForCourseAsync(string userId, int courseId);

    Task<LecturerCourseTestDetailDto?> GetTestDetailAsync(string userId, int courseId, int testId);

    Task<LecturerCourseTestDetailDto?> CreateTestAsync(
        string userId,
        int courseId,
        CreateLecturerCourseTestRequest request);

    Task<LecturerCourseTestDetailDto?> UpdateTestAsync(
        string userId,
        int courseId,
        UpdateLecturerCourseTestRequest request);

    Task<bool> DeleteTestAsync(string userId, int courseId, int testId);

    Task<LecturerCourseTestDetailDto?> UpdateTestAttachmentAsync(
        string userId,
        int courseId,
        int testId,
        string attachmentUrl,
        string attachmentFileName);

    Task<LecturerCourseTestDetailDto?> RemoveTestAttachmentAsync(string userId, int courseId, int testId);
}

public interface IPortalStudentTaskService
{
    Task<IList<MyEnrollmentCourseTaskListItemDto>> GetTasksForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId);

    Task<MyEnrollmentCourseTaskDetailDto?> GetTaskDetailForStudentUserAsync(
        string studentUserId,
        int courseId,
        int taskId);

    Task<IList<MyEnrollmentCourseTaskListItemDto>> GetAllTasksForStudentUserAsync(string studentUserId);

    Task<MyEnrollmentCourseTaskListResultDto> GetGlobalTasksForStudentUserAsync(
        string studentUserId,
        int? studyPlanId = null,
        int? programSemesterNumber = null,
        int? academicSemesterId = null,
        string? tab = null,
        int? limit = null,
        int page = 1,
        int pageSize = 20);

    Task<MyEnrollmentCourseTaskDetailDto?> SubmitTaskAsync(
        string studentUserId,
        int courseId,
        int taskId,
        SubmitStudentCourseTaskRequest request);

    Task<MyEnrollmentCourseTaskDetailDto?> AddSubmissionAttachmentAsync(
        string studentUserId,
        int courseId,
        int taskId,
        string attachmentUrl,
        string attachmentFileName);

    Task<int?> GetOrCreateSubmissionIdAsync(string studentUserId, int courseId, int taskId);

    Task<PagedResult<MyEnrollmentCourseTestListItemDto>> GetAllTestsForStudentUserAsync(
        string studentUserId,
        int page = 1,
        int pageSize = 20);

    Task<int> CountAllTestsForStudentUserAsync(string studentUserId);

    Task<IList<MyEnrollmentCourseTestListItemDto>> GetTestsForStudentUserAsync(string studentUserId, int courseId);

    Task<MyEnrollmentCourseTestDetailDto?> GetTestDetailForStudentUserAsync(
        string studentUserId,
        int courseId,
        int testId);
}
