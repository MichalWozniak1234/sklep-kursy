using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class StudyPlanTuitionRate : Rekord
{
    public int Id { get; set; }
    public int StudyPlanId { get; set; }
    public StudyPlan? StudyPlan { get; set; }
    public decimal MonthlyGrossAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public DateOnly ValidFrom { get; set; }
    public DateOnly? ValidTo { get; set; }
    public string ChangeReason { get; set; } = string.Empty;
}

public class StudentBillingAgreement : Rekord
{
    public int Id { get; set; }
    public int StudentProfileId { get; set; }
    public StudentProfile? StudentProfile { get; set; }
    public int StudyPlanId { get; set; }
    public StudyPlan? StudyPlan { get; set; }
    public int InstallmentCount { get; set; } = 12;
    public DateOnly FirstBillingMonth { get; set; }
    public int DueDayOfMonth { get; set; } = 10;
    public DateOnly? EndDate { get; set; }
    public BillingAgreementStatus Status { get; set; } = BillingAgreementStatus.Draft;
    public InvoiceBuyerKind PayerKind { get; set; } = InvoiceBuyerKind.Person;
    public string PayerName { get; set; } = string.Empty;
    public string PayerNip { get; set; } = string.Empty;
    public string PayerAddress { get; set; } = string.Empty;
    public string PayerEmail { get; set; } = string.Empty;
    public ICollection<StudentCharge> Charges { get; set; } = new List<StudentCharge>();
    public ICollection<TuitionDiscountRequest> DiscountRequests { get; set; } =
        new List<TuitionDiscountRequest>();
}

public class StudentCharge : Rekord
{
    public int Id { get; set; }
    public int StudentBillingAgreementId { get; set; }
    public StudentBillingAgreement? Agreement { get; set; }
    public int StudentProfileId { get; set; }
    public StudentProfile? StudentProfile { get; set; }
    public int BillingYear { get; set; }
    public int BillingMonth { get; set; }
    public int InstallmentNumber { get; set; }
    public DateOnly DueDate { get; set; }
    public decimal BaseAmount { get; set; }
    public TuitionDiscountType? DiscountType { get; set; }
    public decimal DiscountValue { get; set; }
    public decimal FinalAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public StudentChargeStatus Status { get; set; } = StudentChargeStatus.Pending;
    public DateTime? PaidAt { get; set; }
    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
    public Invoice? Invoice { get; set; }
}

public class TuitionDiscountRequest : Rekord
{
    public int Id { get; set; }
    public int StudentProfileId { get; set; }
    public StudentProfile? StudentProfile { get; set; }
    public int StudentBillingAgreementId { get; set; }
    public StudentBillingAgreement? Agreement { get; set; }
    public TuitionDiscountCategory Category { get; set; }
    public string Justification { get; set; } = string.Empty;
    public TuitionDiscountType RequestedType { get; set; }
    public decimal RequestedValue { get; set; }
    public DateOnly RequestedValidFrom { get; set; }
    public DateOnly? RequestedValidTo { get; set; }
    public string AttachmentPath { get; set; } = string.Empty;
    public string AttachmentFileName { get; set; } = string.Empty;
    public string AttachmentContentType { get; set; } = string.Empty;
    public TuitionDiscountRequestStatus Status { get; set; } = TuitionDiscountRequestStatus.Draft;
    public TuitionDiscountType? ApprovedType { get; set; }
    public decimal? ApprovedValue { get; set; }
    public DateOnly? ApprovedValidFrom { get; set; }
    public DateOnly? ApprovedValidTo { get; set; }
    public string DecisionComment { get; set; } = string.Empty;
    public string? DecidedByUserId { get; set; }
    public DateTime? DecidedAt { get; set; }
    public DateTime? SubmittedAt { get; set; }
}
