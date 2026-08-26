using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Identity;

namespace Sklep.Data.Data.Audit;

public static class AuditPolicy
{
    private static readonly Dictionary<Type, AuditTrackingMode> TrackedEntities = new()
    {
        // Tier A — finance and security
        [typeof(Order)] = AuditTrackingMode.Full,
        [typeof(OrderItem)] = AuditTrackingMode.Full,
        [typeof(Payment)] = AuditTrackingMode.Full,
        [typeof(Invoice)] = AuditTrackingMode.Full,
        [typeof(InvoiceLine)] = AuditTrackingMode.Full,
        [typeof(StudyPlanTuitionRate)] = AuditTrackingMode.Full,
        [typeof(StudentBillingAgreement)] = AuditTrackingMode.Full,
        [typeof(StudentCharge)] = AuditTrackingMode.Full,
        [typeof(TuitionDiscountRequest)] = AuditTrackingMode.Full,
        [typeof(Enrollment)] = AuditTrackingMode.Full,
        [typeof(User)] = AuditTrackingMode.Full,
        [typeof(Role)] = AuditTrackingMode.Full,
        [typeof(UserRole)] = AuditTrackingMode.Full,
        [typeof(BuyerProfile)] = AuditTrackingMode.Full,
        [typeof(Address)] = AuditTrackingMode.Full,
        [typeof(SystemParameter)] = AuditTrackingMode.Full,

        // Tier B — admin structure (Intranet)
        [typeof(Course)] = AuditTrackingMode.Full,
        [typeof(Subject)] = AuditTrackingMode.Full,
        [typeof(StudyPlan)] = AuditTrackingMode.Full,
        [typeof(StudyPlanSemester)] = AuditTrackingMode.Full,
        [typeof(StudyPlanItem)] = AuditTrackingMode.Full,
        [typeof(StudyPlanUnlockRule)] = AuditTrackingMode.Full,
        [typeof(StudentGroup)] = AuditTrackingMode.Full,
        [typeof(StudentGroupMember)] = AuditTrackingMode.Full,
        [typeof(CourseGroup)] = AuditTrackingMode.Full,
        [typeof(CourseGroupStudentGroup)] = AuditTrackingMode.Full,
        [typeof(CourseGroupMember)] = AuditTrackingMode.Full,
        [typeof(StudentProfile)] = AuditTrackingMode.Full,
        [typeof(Worker)] = AuditTrackingMode.Full,
        [typeof(Lecturer)] = AuditTrackingMode.Full,
        [typeof(Semester)] = AuditTrackingMode.Full,
        [typeof(Category)] = AuditTrackingMode.Full,
        [typeof(SyllabusSectionDefinition)] = AuditTrackingMode.Full,
        [typeof(GradingScaleBand)] = AuditTrackingMode.Full,
        [typeof(SyllabusDefaultRule)] = AuditTrackingMode.Full,
        [typeof(CourseSyllabus)] = AuditTrackingMode.Full,
        [typeof(CourseSyllabusSection)] = AuditTrackingMode.Full,
    };

    public static bool IsTracked(Type entityType) => TrackedEntities.ContainsKey(entityType);

    public static AuditTrackingMode GetMode(Type entityType) =>
        TrackedEntities.TryGetValue(entityType, out var mode)
            ? mode
            : throw new InvalidOperationException($"Entity type {entityType.Name} is not tracked by audit policy.");

    public static bool ShouldPersistAction(AuditTrackingMode mode, string actionType)
    {
        if (mode == AuditTrackingMode.Full)
        {
            return true;
        }

        return actionType is nameof(AuditActionType.Create)
            or nameof(AuditActionType.SoftDelete)
            or nameof(AuditActionType.Restore)
            or nameof(AuditActionType.Delete);
    }
}
