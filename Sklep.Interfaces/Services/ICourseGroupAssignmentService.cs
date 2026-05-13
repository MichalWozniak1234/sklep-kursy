namespace Sklep.Interfaces.Services;

public interface ICourseGroupAssignmentService
{
    Task AssignEnrollmentToCourseGroupAsync(int enrollmentId);
    Task AssignEnrollmentsForCourseAsync(int courseId);
}
