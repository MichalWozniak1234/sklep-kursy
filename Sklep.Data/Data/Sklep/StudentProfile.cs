using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class StudentProfile : Rekord
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }
    /// <summary>
    /// Konto Customer w portalu WWW, które opłaciło kurs i ma powiązane osobne konto studenckie.
    /// </summary>
    public string? PortalCustomerUserId { get; set; }
    public User? PortalCustomerUser { get; set; }
    public string StudentNumber { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string MiddleName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Pesel { get; set; } = string.Empty;
    public DateOnly? BirthDate { get; set; }
    public string ContactPhoneNumber { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public string InstitutionalEmail { get; set; } = string.Empty;
    public InstitutionalAccountProvisioningStatus InstitutionalAccountProvisioningStatus { get; set; } =
        InstitutionalAccountProvisioningStatus.NotRequired;
    public string? InstitutionalAccountAzureObjectId { get; set; }
    public DateTime? InstitutionalAccountProvisionedAtUtc { get; set; }
    public string? InstitutionalAccountLastProvisioningError { get; set; }
    public string? InstitutionalAccountPendingPasswordProtected { get; set; }
    public StudyMode StudyMode { get; set; } = StudyMode.Stationary;
    public StudentStatus Status { get; set; } = StudentStatus.Active;
    public int CurrentSemesterNumber { get; set; } = 1;
    public string Notes { get; set; } = string.Empty;
    public ICollection<StudentGroupMember> StudentGroupMembers { get; set; } = new List<StudentGroupMember>();
    public ICollection<CourseGroupMember> CourseGroupMembers { get; set; } = new List<CourseGroupMember>();
    public ICollection<StudentStudyPlan> StudentStudyPlans { get; set; } = new List<StudentStudyPlan>();
    public ICollection<StudentBillingAgreement> BillingAgreements { get; set; } =
        new List<StudentBillingAgreement>();
    public ICollection<StudentCharge> Charges { get; set; } = new List<StudentCharge>();
    public ICollection<TuitionDiscountRequest> TuitionDiscountRequests { get; set; } =
        new List<TuitionDiscountRequest>();
}
