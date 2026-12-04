namespace Sklep.Models.DTO.StudentBilling;

public class StudentBillingOverviewDto
{
    public int? AgreementId { get; set; }
    public decimal AmountDue { get; set; }
    public decimal OverdueAmount { get; set; }
    public decimal TotalPaid { get; set; }
    public StudentChargeDto? NextCharge { get; set; }
    public IList<StudentChargeDto> Charges { get; set; } = new List<StudentChargeDto>();
    public IList<StudentPaymentDto> Payments { get; set; } = new List<StudentPaymentDto>();
    public IList<StudentInvoiceDto> Invoices { get; set; } = new List<StudentInvoiceDto>();
    public IList<TuitionDiscountRequestDto> DiscountRequests { get; set; } =
        new List<TuitionDiscountRequestDto>();
}

public class StudentChargeDto
{
    public int Id { get; set; }
    public int StudentProfileId { get; set; }
    public int AgreementId { get; set; }
    public int BillingYear { get; set; }
    public int BillingMonth { get; set; }
    public string BillingPeriod { get; set; } = string.Empty;
    public int InstallmentNumber { get; set; }
    public DateOnly DueDate { get; set; }
    public decimal BaseAmount { get; set; }
    public int? DiscountType { get; set; }
    public decimal DiscountValue { get; set; }
    public decimal FinalAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public DateTime? PaidAt { get; set; }
    public int? InvoiceId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
}

public class StudentPaymentDto
{
    public int Id { get; set; }
    public int StudentChargeId { get; set; }
    public string BillingPeriod { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "PLN";
    public string Provider { get; set; } = string.Empty;
    public int Status { get; set; }
    public DateTime? PaidAt { get; set; }
}

public class StudentInvoiceDto
{
    public int Id { get; set; }
    public int? StudentChargeId { get; set; }
    public int? OrderId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime IssuedAt { get; set; }
    public decimal GrossAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public string SourceType { get; set; } = string.Empty;
}

public class StudyPlanTuitionRateDto
{
    public int Id { get; set; }
    public int StudyPlanId { get; set; }
    public decimal MonthlyGrossAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public DateOnly ValidFrom { get; set; }
    public DateOnly? ValidTo { get; set; }
    public string ChangeReason { get; set; } = string.Empty;
}

public class StudentBillingAgreementDto
{
    public int Id { get; set; }
    public int StudentProfileId { get; set; }
    public int StudyPlanId { get; set; }
    public string StudyPlanName { get; set; } = string.Empty;
    public int InstallmentCount { get; set; }
    public DateOnly FirstBillingMonth { get; set; }
    public int DueDayOfMonth { get; set; }
    public DateOnly? EndDate { get; set; }
    public int Status { get; set; }
    public string PayerName { get; set; } = string.Empty;
    public string PayerNip { get; set; } = string.Empty;
    public string PayerAddress { get; set; } = string.Empty;
    public string PayerEmail { get; set; } = string.Empty;
}

public class TuitionDiscountRequestDto
{
    public int Id { get; set; }
    public int StudentProfileId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public int AgreementId { get; set; }
    public int Category { get; set; }
    public string Justification { get; set; } = string.Empty;
    public int RequestedType { get; set; }
    public decimal RequestedValue { get; set; }
    public DateOnly RequestedValidFrom { get; set; }
    public DateOnly? RequestedValidTo { get; set; }
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public int? ApprovedType { get; set; }
    public decimal? ApprovedValue { get; set; }
    public DateOnly? ApprovedValidFrom { get; set; }
    public DateOnly? ApprovedValidTo { get; set; }
    public string DecisionComment { get; set; } = string.Empty;
    public bool HasAttachment { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public DateTime? DecidedAt { get; set; }
}

public class TuitionDiscountAttachmentDto
{
    public string Path { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = "application/octet-stream";
}

public class CreateTuitionRateRequest
{
    public decimal MonthlyGrossAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public DateOnly ValidFrom { get; set; }
    public string ChangeReason { get; set; } = string.Empty;
}

public class SaveBillingAgreementRequest
{
    public int StudyPlanId { get; set; }
    public int InstallmentCount { get; set; }
    public DateOnly FirstBillingMonth { get; set; }
    public int DueDayOfMonth { get; set; } = 10;
    public DateOnly? EndDate { get; set; }
    public int Status { get; set; }
    public int PayerKind { get; set; }
    public string PayerName { get; set; } = string.Empty;
    public string PayerNip { get; set; } = string.Empty;
    public string PayerAddress { get; set; } = string.Empty;
    public string PayerEmail { get; set; } = string.Empty;
}

public class SubmitTuitionDiscountRequest
{
    public int AgreementId { get; set; }
    public int Category { get; set; }
    public string Justification { get; set; } = string.Empty;
    public int RequestedType { get; set; }
    public decimal RequestedValue { get; set; }
    public DateOnly RequestedValidFrom { get; set; }
    public DateOnly? RequestedValidTo { get; set; }
}

public class DecideTuitionDiscountRequest
{
    public bool Approve { get; set; }
    public int? ApprovedType { get; set; }
    public decimal? ApprovedValue { get; set; }
    public DateOnly? ValidFrom { get; set; }
    public DateOnly? ValidTo { get; set; }
    public string Comment { get; set; } = string.Empty;
}
