using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Students;

namespace Sklep.Infrastructure.Services;

public class OrderFulfillmentService : IOrderFulfillmentService
{
    private readonly SklepDbContext _context;
    private readonly ICustomerPromotionService _customerPromotionService;
    private readonly ICourseGroupAssignmentService _courseGroupAssignmentService;
    private readonly IInstitutionalAccountProvisioningService _institutionalAccountProvisioningService;
    private readonly IEmailNotificationService _emailNotificationService;
    private readonly IStudyPlanEnrollmentSyncService _studyPlanEnrollmentSyncService;
    private readonly IPortalNotificationService _portalNotificationService;
    private readonly IInvoiceService _invoiceService;
    private readonly ILogger<OrderFulfillmentService> _logger;

    public OrderFulfillmentService(
        SklepDbContext context,
        ICustomerPromotionService customerPromotionService,
        ICourseGroupAssignmentService courseGroupAssignmentService,
        IInstitutionalAccountProvisioningService institutionalAccountProvisioningService,
        IEmailNotificationService emailNotificationService,
        IStudyPlanEnrollmentSyncService studyPlanEnrollmentSyncService,
        IPortalNotificationService portalNotificationService,
        IInvoiceService invoiceService,
        ILogger<OrderFulfillmentService> logger)
    {
        _context = context;
        _customerPromotionService = customerPromotionService;
        _courseGroupAssignmentService = courseGroupAssignmentService;
        _institutionalAccountProvisioningService = institutionalAccountProvisioningService;
        _emailNotificationService = emailNotificationService;
        _studyPlanEnrollmentSyncService = studyPlanEnrollmentSyncService;
        _portalNotificationService = portalNotificationService;
        _invoiceService = invoiceService;
        _logger = logger;
    }

    public async Task OnOrderPaidAsync(int orderId)
    {
        var orderStatus = await _context.Orders
            .AsNoTracking()
            .Where(order => order.Id == orderId && !order.IsDeleted)
            .Select(order => order.Status)
            .FirstOrDefaultAsync();

        if (!IsSeatOccupyingStatus(orderStatus))
        {
            return;
        }

        var promotionResult = await _customerPromotionService.PromoteAfterPaidOrderAsync(orderId);

        if (promotionResult.ShouldSendCredentialsEmail &&
            promotionResult.StudentProfileId.HasValue &&
            !string.IsNullOrWhiteSpace(promotionResult.InstitutionalEmail) &&
            !string.IsNullOrWhiteSpace(promotionResult.TemporaryPassword))
        {
            var provisioningResult = await _institutionalAccountProvisioningService.ProvisionStudentAccountAsync(
                new InstitutionalAccountProvisioningRequest
                {
                    StudentProfileId = promotionResult.StudentProfileId.Value,
                    InstitutionalEmail = promotionResult.InstitutionalEmail,
                    TemporaryPassword = promotionResult.TemporaryPassword,
                    FirstName = promotionResult.FirstName,
                    LastName = promotionResult.LastName,
                    DisplayName = promotionResult.DisplayName
                });

            promotionResult.InstitutionalAccountProvisioningStatus = provisioningResult.Status;
            promotionResult.InstitutionalAccountProvisioningMessage = provisioningResult.Message;
        }

        var enrollmentIds = await _context.Enrollments
            .AsNoTracking()
            .Where(enrollment =>
                !enrollment.IsDeleted &&
                enrollment.OrderItem != null &&
                enrollment.OrderItem.OrderId == orderId)
            .Select(enrollment => enrollment.Id)
            .ToListAsync();

        foreach (var enrollmentId in enrollmentIds)
        {
            await _courseGroupAssignmentService.AssignEnrollmentToCourseGroupAsync(enrollmentId);
            await _studyPlanEnrollmentSyncService.UnlockShopPlansForEnrollmentAsync(enrollmentId);
        }

        await _portalNotificationService.NotifyPaidOrderAsync(orderId);

        try
        {
            await _invoiceService.EnsureInvoiceForPaidOrderAsync(orderId);
        }
        catch (Exception exception)
        {
            _logger.LogError(exception, "Nie udało się wystawić faktury dla zamówienia {OrderId}.", orderId);
        }

        if (promotionResult.ShouldSendCredentialsEmail &&
            !string.IsNullOrWhiteSpace(promotionResult.PortalLoginEmail) &&
            !string.IsNullOrWhiteSpace(promotionResult.InstitutionalEmail) &&
            !string.IsNullOrWhiteSpace(promotionResult.TemporaryPassword))
        {
            await _emailNotificationService.SendStudentCredentialsEmailAsync(
                promotionResult.PortalLoginEmail,
                promotionResult.InstitutionalEmail,
                promotionResult.TemporaryPassword,
                promotionResult.PortalLoginEmail,
                promotionResult.CourseTitles,
                BuildAccountActivationNote(promotionResult.InstitutionalAccountProvisioningStatus));
        }
    }

    private static string? BuildAccountActivationNote(int provisioningStatus)
    {
        return provisioningStatus switch
        {
            (int)InstitutionalAccountProvisioningStatus.Pending =>
                "Konto w Microsoft 365 zostanie utworzone po uruchomieniu integracji z Azure AD. Zachowaj login i hasło tymczasowe.",
            (int)InstitutionalAccountProvisioningStatus.Provisioned =>
                "Konto w Microsoft 365 jest aktywne — możesz logować się do Teams i pakietu Office podanym loginem studenckim.",
            (int)InstitutionalAccountProvisioningStatus.Failed =>
                "Automatyczne utworzenie konta w Microsoft 365 nie powiodło się — administracja skontaktuje się z Tobą lub ponowi synchronizację.",
            _ => null
        };
    }

    private static bool IsSeatOccupyingStatus(OrderStatus status)
    {
        return status is OrderStatus.Paid or OrderStatus.Completed;
    }
}
