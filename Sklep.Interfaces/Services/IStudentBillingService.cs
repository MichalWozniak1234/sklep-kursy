using Sklep.Models.DTO.StudentBilling;

namespace Sklep.Interfaces.Services;

public interface IStudentBillingService
{
    Task<int> GenerateDueChargesAsync(DateTime utcNow, CancellationToken cancellationToken = default);
    Task<StudentBillingOverviewDto?> GetMyBillingAsync(string userId, CancellationToken cancellationToken = default);
    Task<StudentBillingOverviewDto?> GetStudentBillingAsync(int studentId, CancellationToken cancellationToken = default);
    Task<StudentChargeDto?> GetOwnedChargeAsync(int chargeId, string userId, CancellationToken cancellationToken = default);
    Task<StudentChargeDto?> MarkChargePaidAsync(
        int chargeId,
        int paymentId,
        DateTime paidAt,
        CancellationToken cancellationToken = default);
    Task<int?> ProcessStripePaymentAsync(
        int chargeId,
        string sessionId,
        string paymentIntentId,
        DateTime paidAt,
        CancellationToken cancellationToken = default);
    Task<TuitionDiscountRequestDto> SubmitDiscountAsync(
        string userId,
        SubmitTuitionDiscountRequest request,
        CancellationToken cancellationToken = default);
    Task<bool> SaveDiscountAttachmentAsync(
        int requestId,
        string userId,
        string path,
        string fileName,
        string contentType,
        CancellationToken cancellationToken = default);
    Task<TuitionDiscountAttachmentDto?> GetDiscountAttachmentAsync(
        int requestId,
        string? studentUserId,
        bool allowAdministration,
        CancellationToken cancellationToken = default);
    Task<IList<TuitionDiscountRequestDto>> GetDiscountQueueAsync(
        int? status,
        CancellationToken cancellationToken = default);
    Task<TuitionDiscountRequestDto?> DecideDiscountAsync(
        int requestId,
        DecideTuitionDiscountRequest request,
        string? decisionUserId,
        CancellationToken cancellationToken = default);
    Task<IList<StudyPlanTuitionRateDto>> GetTuitionRatesAsync(
        int studyPlanId,
        CancellationToken cancellationToken = default);
    Task<StudyPlanTuitionRateDto> AddTuitionRateAsync(
        int studyPlanId,
        CreateTuitionRateRequest request,
        CancellationToken cancellationToken = default);
    Task<StudentBillingAgreementDto?> GetAgreementAsync(
        int studentId,
        CancellationToken cancellationToken = default);
    Task<StudentBillingAgreementDto> SaveAgreementAsync(
        int studentId,
        SaveBillingAgreementRequest request,
        CancellationToken cancellationToken = default);
    Task<StudentChargeDto?> GenerateCurrentChargeAsync(
        int studentId,
        DateTime utcNow,
        CancellationToken cancellationToken = default);
    Task<bool> CancelChargeAsync(int chargeId, CancellationToken cancellationToken = default);
    Task<int?> GetOwnedInvoiceIdAsync(int invoiceId, string userId, CancellationToken cancellationToken = default);
}
