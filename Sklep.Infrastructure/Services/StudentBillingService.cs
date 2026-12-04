using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.StudentBilling;

namespace Sklep.Infrastructure.Services;

public class StudentBillingService : IStudentBillingService
{
    private readonly SklepDbContext _context;

    public StudentBillingService(SklepDbContext context)
    {
        _context = context;
    }

    public async Task<int> GenerateDueChargesAsync(
        DateTime utcNow,
        CancellationToken cancellationToken = default)
    {
        var today = DateOnly.FromDateTime(ToWarsawTime(utcNow));
        var agreements = await _context.StudentBillingAgreements
            .AsNoTracking()
            .Where(item => item.Status == BillingAgreementStatus.Active)
            .ToListAsync(cancellationToken);

        var created = 0;
        foreach (var agreement in agreements)
        {
            created += await GenerateAgreementChargesAsync(agreement, today, cancellationToken);
        }

        await MarkOverdueAsync(today, cancellationToken);
        return created;
    }

    public async Task<StudentBillingOverviewDto?> GetMyBillingAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var studentId = await _context.StudentProfiles
            .AsNoTracking()
            .Where(item => item.UserId == userId)
            .Select(item => (int?)item.Id)
            .FirstOrDefaultAsync(cancellationToken);
        return studentId is null ? null : await GetStudentBillingAsync(studentId.Value, cancellationToken);
    }

    public async Task<StudentBillingOverviewDto?> GetStudentBillingAsync(
        int studentId,
        CancellationToken cancellationToken = default)
    {
        var student = await _context.StudentProfiles
            .AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == studentId, cancellationToken);
        if (student is null)
        {
            return null;
        }

        var charges = await _context.StudentCharges
            .AsNoTracking()
            .Include(item => item.Invoice)
            .Where(item => item.StudentProfileId == studentId)
            .OrderByDescending(item => item.BillingYear)
            .ThenByDescending(item => item.BillingMonth)
            .ToListAsync(cancellationToken);

        var payments = await _context.Payments
            .AsNoTracking()
            .Include(item => item.StudentCharge)
            .Where(item => item.StudentCharge != null && item.StudentCharge.StudentProfileId == studentId)
            .OrderByDescending(item => item.PaidAt)
            .ToListAsync(cancellationToken);

        var invoiceUserIds = new[] { student.UserId, student.PortalCustomerUserId }
            .Where(item => !string.IsNullOrWhiteSpace(item))
            .ToArray();
        var invoices = await _context.Invoices
            .AsNoTracking()
            .Include(item => item.Order)
            .Include(item => item.StudentCharge)
            .Where(item =>
                (item.StudentCharge != null && item.StudentCharge.StudentProfileId == studentId)
                || (item.Order != null && invoiceUserIds.Contains(item.Order.UserId)))
            .OrderByDescending(item => item.IssuedAt)
            .ToListAsync(cancellationToken);

        var discounts = await _context.TuitionDiscountRequests
            .AsNoTracking()
            .Include(item => item.StudentProfile)
            .Where(item => item.StudentProfileId == studentId)
            .OrderByDescending(item => item.CreateDatetimeAt)
            .ToListAsync(cancellationToken);
        var agreementId = await _context.StudentBillingAgreements
            .AsNoTracking()
            .Where(item => item.StudentProfileId == studentId
                && item.Status == BillingAgreementStatus.Active)
            .OrderByDescending(item => item.Id)
            .Select(item => (int?)item.Id)
            .FirstOrDefaultAsync(cancellationToken);

        var open = charges.Where(item =>
            item.Status is StudentChargeStatus.Pending or StudentChargeStatus.Overdue);
        return new StudentBillingOverviewDto
        {
            AgreementId = agreementId,
            AmountDue = open.Sum(item => item.FinalAmount),
            OverdueAmount = charges
                .Where(item => item.Status == StudentChargeStatus.Overdue)
                .Sum(item => item.FinalAmount),
            TotalPaid = charges
                .Where(item => item.Status == StudentChargeStatus.Paid)
                .Sum(item => item.FinalAmount),
            NextCharge = charges
                .Where(item => item.Status == StudentChargeStatus.Pending)
                .OrderBy(item => item.DueDate)
                .Select(MapCharge)
                .FirstOrDefault(),
            Charges = charges.Select(MapCharge).ToList(),
            Payments = payments.Select(MapPayment).ToList(),
            Invoices = invoices.Select(MapInvoice).ToList(),
            DiscountRequests = discounts.Select(MapDiscount).ToList()
        };
    }

    public async Task<StudentChargeDto?> GetOwnedChargeAsync(
        int chargeId,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var charge = await _context.StudentCharges
            .AsNoTracking()
            .Include(item => item.Invoice)
            .FirstOrDefaultAsync(
                item => item.Id == chargeId
                    && item.StudentProfile != null
                    && item.StudentProfile.UserId == userId,
                cancellationToken);
        return charge is null ? null : MapCharge(charge);
    }

    public async Task<StudentChargeDto?> MarkChargePaidAsync(
        int chargeId,
        int paymentId,
        DateTime paidAt,
        CancellationToken cancellationToken = default)
    {
        var charge = await _context.StudentCharges
            .Include(item => item.Invoice)
            .FirstOrDefaultAsync(item => item.Id == chargeId, cancellationToken);
        if (charge is null || charge.Status == StudentChargeStatus.Cancelled)
        {
            return null;
        }

        charge.Status = StudentChargeStatus.Paid;
        charge.PaidAt ??= paidAt;
        await _context.SaveChangesAsync(cancellationToken);
        return MapCharge(charge);
    }

    public async Task<int?> ProcessStripePaymentAsync(
        int chargeId,
        string sessionId,
        string paymentIntentId,
        DateTime paidAt,
        CancellationToken cancellationToken = default)
    {
        var charge = await _context.StudentCharges
            .FirstOrDefaultAsync(item => item.Id == chargeId, cancellationToken);
        if (charge is null || charge.Status == StudentChargeStatus.Cancelled)
        {
            return null;
        }

        var providerId = string.IsNullOrWhiteSpace(paymentIntentId) ? sessionId : paymentIntentId;
        var payment = await _context.Payments
            .FirstOrDefaultAsync(
                item => item.StudentChargeId == chargeId
                    && (item.ProviderPaymentId == providerId || item.TransactionReference == sessionId),
                cancellationToken);
        if (payment is null)
        {
            payment = new Payment
            {
                StudentChargeId = chargeId,
                Provider = "stripe",
                ProviderPaymentId = providerId,
                TransactionReference = sessionId,
                Amount = charge.FinalAmount,
                Currency = charge.Currency,
                Status = PaymentStatus.Succeeded,
                PaidAt = paidAt
            };
            _context.Payments.Add(payment);
        }
        else
        {
            payment.Status = PaymentStatus.Succeeded;
            payment.PaidAt ??= paidAt;
        }

        charge.Status = StudentChargeStatus.Paid;
        charge.PaidAt ??= paidAt;
        await _context.SaveChangesAsync(cancellationToken);
        return payment.Id;
    }

    public async Task<TuitionDiscountRequestDto> SubmitDiscountAsync(
        string userId,
        SubmitTuitionDiscountRequest request,
        CancellationToken cancellationToken = default)
    {
        ValidateDiscount(request.RequestedType, request.RequestedValue);
        var agreement = await _context.StudentBillingAgreements
            .Include(item => item.StudentProfile)
            .FirstOrDefaultAsync(
                item => item.Id == request.AgreementId
                    && item.StudentProfile != null
                    && item.StudentProfile.UserId == userId,
                cancellationToken)
            ?? throw new KeyNotFoundException("Nie znaleziono umowy studenta.");

        var entity = new TuitionDiscountRequest
        {
            StudentProfileId = agreement.StudentProfileId,
            StudentBillingAgreementId = agreement.Id,
            Category = (TuitionDiscountCategory)request.Category,
            Justification = request.Justification.Trim(),
            RequestedType = (TuitionDiscountType)request.RequestedType,
            RequestedValue = request.RequestedValue,
            RequestedValidFrom = FirstOfMonth(request.RequestedValidFrom),
            RequestedValidTo = request.RequestedValidTo is null
                ? null
                : LastOfMonth(request.RequestedValidTo.Value),
            Status = TuitionDiscountRequestStatus.Submitted,
            SubmittedAt = DateTime.UtcNow
        };
        if (entity.Justification.Length < 10)
        {
            throw new InvalidOperationException("Uzasadnienie musi mieć co najmniej 10 znaków.");
        }

        _context.TuitionDiscountRequests.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);
        entity.StudentProfile = agreement.StudentProfile;
        return MapDiscount(entity);
    }

    public async Task<bool> SaveDiscountAttachmentAsync(
        int requestId,
        string userId,
        string path,
        string fileName,
        string contentType,
        CancellationToken cancellationToken = default)
    {
        var entity = await _context.TuitionDiscountRequests
            .FirstOrDefaultAsync(
                item => item.Id == requestId
                    && item.StudentProfile != null
                    && item.StudentProfile.UserId == userId
                    && item.Status == TuitionDiscountRequestStatus.Submitted,
                cancellationToken);
        if (entity is null)
        {
            return false;
        }

        entity.AttachmentPath = path;
        entity.AttachmentFileName = fileName;
        entity.AttachmentContentType = contentType;
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<TuitionDiscountAttachmentDto?> GetDiscountAttachmentAsync(
        int requestId,
        string? studentUserId,
        bool allowAdministration,
        CancellationToken cancellationToken = default)
    {
        var entity = await _context.TuitionDiscountRequests
            .AsNoTracking()
            .FirstOrDefaultAsync(
                item => item.Id == requestId
                    && !string.IsNullOrWhiteSpace(item.AttachmentPath)
                    && (allowAdministration
                        || (item.StudentProfile != null && item.StudentProfile.UserId == studentUserId)),
                cancellationToken);
        return entity is null
            ? null
            : new TuitionDiscountAttachmentDto
            {
                Path = entity.AttachmentPath,
                FileName = entity.AttachmentFileName,
                ContentType = entity.AttachmentContentType
            };
    }

    public async Task<IList<TuitionDiscountRequestDto>> GetDiscountQueueAsync(
        int? status,
        CancellationToken cancellationToken = default)
    {
        var query = _context.TuitionDiscountRequests
            .AsNoTracking()
            .Include(item => item.StudentProfile)
            .AsQueryable();
        if (status.HasValue)
        {
            query = query.Where(item => (int)item.Status == status.Value);
        }

        return (await query.OrderByDescending(item => item.SubmittedAt).ToListAsync(cancellationToken))
            .Select(MapDiscount)
            .ToList();
    }

    public async Task<TuitionDiscountRequestDto?> DecideDiscountAsync(
        int requestId,
        DecideTuitionDiscountRequest request,
        string? decisionUserId,
        CancellationToken cancellationToken = default)
    {
        var entity = await _context.TuitionDiscountRequests
            .Include(item => item.StudentProfile)
            .FirstOrDefaultAsync(item => item.Id == requestId, cancellationToken);
        if (entity is null || entity.Status != TuitionDiscountRequestStatus.Submitted)
        {
            return null;
        }

        if (request.Approve)
        {
            if (request.ApprovedType is null || request.ApprovedValue is null || request.ValidFrom is null)
            {
                throw new InvalidOperationException("Zatwierdzona zniżka wymaga rodzaju, wartości i daty początku.");
            }

            ValidateDiscount(request.ApprovedType.Value, request.ApprovedValue.Value);
            var from = FirstOfMonth(request.ValidFrom.Value);
            DateOnly? to = request.ValidTo is null ? null : LastOfMonth(request.ValidTo.Value);
            var overlaps = await _context.TuitionDiscountRequests.AnyAsync(
                item => item.Id != entity.Id
                    && item.StudentBillingAgreementId == entity.StudentBillingAgreementId
                    && item.Status == TuitionDiscountRequestStatus.Approved
                    && item.ApprovedValidFrom <= (to ?? DateOnly.MaxValue)
                    && (item.ApprovedValidTo == null || item.ApprovedValidTo >= from),
                cancellationToken);
            if (overlaps)
            {
                throw new InvalidOperationException("W tym okresie obowiązuje już inna zatwierdzona zniżka.");
            }

            entity.Status = TuitionDiscountRequestStatus.Approved;
            entity.ApprovedType = (TuitionDiscountType)request.ApprovedType.Value;
            entity.ApprovedValue = request.ApprovedValue.Value;
            entity.ApprovedValidFrom = from;
            entity.ApprovedValidTo = to;
        }
        else
        {
            entity.Status = TuitionDiscountRequestStatus.Rejected;
        }

        entity.DecisionComment = request.Comment.Trim();
        entity.DecidedByUserId = decisionUserId;
        entity.DecidedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync(cancellationToken);
        return MapDiscount(entity);
    }

    public async Task<IList<StudyPlanTuitionRateDto>> GetTuitionRatesAsync(
        int studyPlanId,
        CancellationToken cancellationToken = default)
    {
        return (await _context.StudyPlanTuitionRates
                .AsNoTracking()
                .Where(item => item.StudyPlanId == studyPlanId)
                .OrderByDescending(item => item.ValidFrom)
                .ToListAsync(cancellationToken))
            .Select(MapRate)
            .ToList();
    }

    public async Task<StudyPlanTuitionRateDto> AddTuitionRateAsync(
        int studyPlanId,
        CreateTuitionRateRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.MonthlyGrossAmount < 0)
        {
            throw new InvalidOperationException("Stawka nie może być ujemna.");
        }

        var from = FirstOfMonth(request.ValidFrom);
        if (await _context.StudyPlanTuitionRates.AnyAsync(
                item => item.StudyPlanId == studyPlanId && item.ValidFrom == from,
                cancellationToken))
        {
            throw new InvalidOperationException("Stawka od tego miesiąca już istnieje.");
        }

        var previous = await _context.StudyPlanTuitionRates
            .Where(item => item.StudyPlanId == studyPlanId
                && item.ValidFrom < from
                && (item.ValidTo == null || item.ValidTo >= from))
            .OrderByDescending(item => item.ValidFrom)
            .FirstOrDefaultAsync(cancellationToken);
        if (previous is not null)
        {
            previous.ValidTo = from.AddDays(-1);
        }

        var rate = new StudyPlanTuitionRate
        {
            StudyPlanId = studyPlanId,
            MonthlyGrossAmount = decimal.Round(request.MonthlyGrossAmount, 2),
            Currency = string.IsNullOrWhiteSpace(request.Currency) ? "PLN" : request.Currency.Trim().ToUpperInvariant(),
            ValidFrom = from,
            ChangeReason = request.ChangeReason.Trim()
        };
        _context.StudyPlanTuitionRates.Add(rate);
        await _context.SaveChangesAsync(cancellationToken);
        return MapRate(rate);
    }

    public async Task<StudentBillingAgreementDto?> GetAgreementAsync(
        int studentId,
        CancellationToken cancellationToken = default)
    {
        var agreement = await _context.StudentBillingAgreements
            .AsNoTracking()
            .Include(item => item.StudyPlan)
            .Where(item => item.StudentProfileId == studentId)
            .OrderByDescending(item => item.Id)
            .FirstOrDefaultAsync(cancellationToken);
        return agreement is null ? null : MapAgreement(agreement);
    }

    public async Task<StudentBillingAgreementDto> SaveAgreementAsync(
        int studentId,
        SaveBillingAgreementRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.InstallmentCount < 1 || request.DueDayOfMonth is < 1 or > 28)
        {
            throw new InvalidOperationException("Liczba rat i dzień płatności są nieprawidłowe.");
        }

        var entity = await _context.StudentBillingAgreements
            .Include(item => item.StudyPlan)
            .Where(item => item.StudentProfileId == studentId)
            .OrderByDescending(item => item.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (entity is null)
        {
            entity = new StudentBillingAgreement { StudentProfileId = studentId };
            _context.StudentBillingAgreements.Add(entity);
        }

        entity.StudyPlanId = request.StudyPlanId;
        entity.InstallmentCount = request.InstallmentCount;
        entity.FirstBillingMonth = FirstOfMonth(request.FirstBillingMonth);
        entity.DueDayOfMonth = request.DueDayOfMonth;
        entity.EndDate = request.EndDate;
        entity.Status = (BillingAgreementStatus)request.Status;
        entity.PayerKind = (InvoiceBuyerKind)request.PayerKind;
        entity.PayerName = request.PayerName.Trim();
        entity.PayerNip = request.PayerNip.Trim();
        entity.PayerAddress = request.PayerAddress.Trim();
        entity.PayerEmail = request.PayerEmail.Trim();
        await _context.SaveChangesAsync(cancellationToken);
        await _context.Entry(entity).Reference(item => item.StudyPlan).LoadAsync(cancellationToken);
        return MapAgreement(entity);
    }

    public async Task<StudentChargeDto?> GenerateCurrentChargeAsync(
        int studentId,
        DateTime utcNow,
        CancellationToken cancellationToken = default)
    {
        var agreement = await _context.StudentBillingAgreements
            .AsNoTracking()
            .Where(item => item.StudentProfileId == studentId
                && item.Status == BillingAgreementStatus.Active)
            .OrderByDescending(item => item.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (agreement is null)
        {
            return null;
        }

        var today = DateOnly.FromDateTime(ToWarsawTime(utcNow));
        await GenerateAgreementChargesAsync(agreement, today, cancellationToken, forceCurrentMonth: true);
        var charge = await _context.StudentCharges
            .AsNoTracking()
            .Include(item => item.Invoice)
            .FirstOrDefaultAsync(
                item => item.StudentBillingAgreementId == agreement.Id
                    && item.BillingYear == today.Year
                    && item.BillingMonth == today.Month,
                cancellationToken);
        return charge is null ? null : MapCharge(charge);
    }

    public async Task<bool> CancelChargeAsync(int chargeId, CancellationToken cancellationToken = default)
    {
        var charge = await _context.StudentCharges.FirstOrDefaultAsync(item => item.Id == chargeId, cancellationToken);
        if (charge is null || charge.Status == StudentChargeStatus.Paid)
        {
            return false;
        }

        charge.Status = StudentChargeStatus.Cancelled;
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<int?> GetOwnedInvoiceIdAsync(
        int invoiceId,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var linkedCustomerUserId = await _context.StudentProfiles
            .AsNoTracking()
            .Where(student => student.UserId == userId)
            .Select(student => student.PortalCustomerUserId)
            .FirstOrDefaultAsync(cancellationToken);
        var owned = await _context.Invoices
            .AsNoTracking()
            .AnyAsync(item => item.Id == invoiceId
                && ((item.StudentCharge != null
                        && item.StudentCharge.StudentProfile != null
                        && item.StudentCharge.StudentProfile.UserId == userId)
                    || (item.Order != null && item.Order.UserId == userId)
                    || (item.Order != null
                        && linkedCustomerUserId != null
                        && item.Order.UserId == linkedCustomerUserId)),
                cancellationToken);
        return owned ? invoiceId : null;
    }

    private async Task<int> GenerateAgreementChargesAsync(
        StudentBillingAgreement agreement,
        DateOnly today,
        CancellationToken cancellationToken,
        bool forceCurrentMonth = false)
    {
        var currentMonth = new DateOnly(today.Year, today.Month, 1);
        var firstMonth = FirstOfMonth(agreement.FirstBillingMonth);
        var created = 0;
        for (var installment = 1; installment <= agreement.InstallmentCount; installment++)
        {
            var period = firstMonth.AddMonths(installment - 1);
            if (period > currentMonth || (agreement.EndDate.HasValue && period > agreement.EndDate.Value))
            {
                break;
            }

            var dueDate = new DateOnly(period.Year, period.Month, agreement.DueDayOfMonth);
            if (dueDate > today && !(forceCurrentMonth && period == currentMonth))
            {
                continue;
            }

            if (await _context.StudentCharges.AnyAsync(
                    item => item.StudentBillingAgreementId == agreement.Id
                        && item.BillingYear == period.Year
                        && item.BillingMonth == period.Month,
                    cancellationToken))
            {
                continue;
            }

            var rate = await _context.StudyPlanTuitionRates
                .AsNoTracking()
                .Where(item => item.StudyPlanId == agreement.StudyPlanId
                    && item.ValidFrom <= dueDate
                    && (item.ValidTo == null || item.ValidTo >= dueDate))
                .OrderByDescending(item => item.ValidFrom)
                .FirstOrDefaultAsync(cancellationToken);
            if (rate is null)
            {
                continue;
            }

            var discount = await _context.TuitionDiscountRequests
                .AsNoTracking()
                .Where(item => item.StudentBillingAgreementId == agreement.Id
                    && item.Status == TuitionDiscountRequestStatus.Approved
                    && item.ApprovedValidFrom <= dueDate
                    && (item.ApprovedValidTo == null || item.ApprovedValidTo >= dueDate))
                .OrderByDescending(item => item.DecidedAt)
                .FirstOrDefaultAsync(cancellationToken);
            var amount = CalculateFinalAmount(rate.MonthlyGrossAmount, discount);
            var charge = new StudentCharge
            {
                StudentBillingAgreementId = agreement.Id,
                StudentProfileId = agreement.StudentProfileId,
                BillingYear = period.Year,
                BillingMonth = period.Month,
                InstallmentNumber = installment,
                DueDate = dueDate,
                BaseAmount = rate.MonthlyGrossAmount,
                DiscountType = discount?.ApprovedType,
                DiscountValue = discount?.ApprovedValue ?? 0,
                FinalAmount = amount,
                Currency = rate.Currency,
                Status = dueDate < today ? StudentChargeStatus.Overdue : StudentChargeStatus.Pending
            };
            _context.StudentCharges.Add(charge);
            try
            {
                await _context.SaveChangesAsync(cancellationToken);
            }
            catch (DbUpdateException)
            {
                _context.Entry(charge).State = EntityState.Detached;
                if (await _context.StudentCharges.AnyAsync(
                        item => item.StudentBillingAgreementId == agreement.Id
                            && item.BillingYear == period.Year
                            && item.BillingMonth == period.Month,
                        cancellationToken))
                {
                    continue;
                }

                throw;
            }
            var recipientUserId = await _context.StudentProfiles
                .Where(item => item.Id == agreement.StudentProfileId)
                .Select(item => item.UserId)
                .FirstAsync(cancellationToken);
            _context.PortalNotifications.Add(new PortalNotification
            {
                RecipientUserId = recipientUserId,
                Title = "Nowa rata czesnego",
                Body = $"Naliczono czesne za {period.Month:D2}/{period.Year:D4}. Termin płatności: {dueDate:dd.MM.yyyy}.",
                Type = "StudentBilling",
                SourceType = "StudentCharge",
                SourceId = charge.Id,
                LinkUrl = "#student-payments"
            });
            await _context.SaveChangesAsync(cancellationToken);
            created++;
        }

        return created;
    }

    private async Task MarkOverdueAsync(DateOnly today, CancellationToken cancellationToken)
    {
        var pending = await _context.StudentCharges
            .Where(item => item.Status == StudentChargeStatus.Pending && item.DueDate < today)
            .ToListAsync(cancellationToken);
        foreach (var charge in pending)
        {
            charge.Status = StudentChargeStatus.Overdue;
        }

        if (pending.Count > 0)
        {
            await _context.SaveChangesAsync(cancellationToken);
        }
    }

    private static decimal CalculateFinalAmount(
        decimal baseAmount,
        TuitionDiscountRequest? discount)
    {
        if (discount?.ApprovedType is null || discount.ApprovedValue is null)
        {
            return decimal.Round(baseAmount, 2, MidpointRounding.AwayFromZero);
        }

        var result = discount.ApprovedType == TuitionDiscountType.Percentage
            ? baseAmount * (1 - discount.ApprovedValue.Value / 100m)
            : baseAmount - discount.ApprovedValue.Value;
        return decimal.Round(Math.Max(0, result), 2, MidpointRounding.AwayFromZero);
    }

    private static void ValidateDiscount(int type, decimal value)
    {
        if (!Enum.IsDefined(typeof(TuitionDiscountType), type)
            || value <= 0
            || ((TuitionDiscountType)type == TuitionDiscountType.Percentage && value > 100))
        {
            throw new InvalidOperationException("Nieprawidłowa wartość zniżki.");
        }
    }

    private static DateOnly FirstOfMonth(DateOnly value) => new(value.Year, value.Month, 1);
    private static DateOnly LastOfMonth(DateOnly value) =>
        new(value.Year, value.Month, DateTime.DaysInMonth(value.Year, value.Month));

    private static DateTime ToWarsawTime(DateTime utcNow)
    {
        var utc = DateTime.SpecifyKind(utcNow, DateTimeKind.Utc);
        try
        {
            var zone = TimeZoneInfo.FindSystemTimeZoneById(
                OperatingSystem.IsWindows() ? "Central European Standard Time" : "Europe/Warsaw");
            return TimeZoneInfo.ConvertTimeFromUtc(utc, zone);
        }
        catch (TimeZoneNotFoundException)
        {
            return utc;
        }
    }

    private static StudentChargeDto MapCharge(StudentCharge item) => new()
    {
        Id = item.Id,
        StudentProfileId = item.StudentProfileId,
        AgreementId = item.StudentBillingAgreementId,
        BillingYear = item.BillingYear,
        BillingMonth = item.BillingMonth,
        BillingPeriod = $"{item.BillingYear:D4}-{item.BillingMonth:D2}",
        InstallmentNumber = item.InstallmentNumber,
        DueDate = item.DueDate,
        BaseAmount = item.BaseAmount,
        DiscountType = item.DiscountType.HasValue ? (int)item.DiscountType.Value : null,
        DiscountValue = item.DiscountValue,
        FinalAmount = item.FinalAmount,
        Currency = item.Currency,
        Status = (int)item.Status,
        StatusLabel = GetChargeStatusLabel(item.Status),
        PaidAt = item.PaidAt,
        InvoiceId = item.Invoice?.Id,
        InvoiceNumber = item.Invoice?.InvoiceNumber ?? string.Empty
    };

    private static StudentPaymentDto MapPayment(Payment item) => new()
    {
        Id = item.Id,
        StudentChargeId = item.StudentChargeId ?? 0,
        BillingPeriod = item.StudentCharge is null
            ? string.Empty
            : $"{item.StudentCharge.BillingYear:D4}-{item.StudentCharge.BillingMonth:D2}",
        Amount = item.Amount,
        Currency = item.Currency,
        Provider = item.Provider,
        Status = (int)item.Status,
        PaidAt = item.PaidAt
    };

    private static StudentInvoiceDto MapInvoice(Invoice item) => new()
    {
        Id = item.Id,
        StudentChargeId = item.StudentChargeId,
        OrderId = item.OrderId,
        InvoiceNumber = item.InvoiceNumber,
        IssuedAt = item.IssuedAt,
        GrossAmount = item.GrossAmount,
        Currency = item.Currency,
        SourceType = item.StudentChargeId.HasValue ? "Czesne" : "Kurs"
    };

    private static StudyPlanTuitionRateDto MapRate(StudyPlanTuitionRate item) => new()
    {
        Id = item.Id,
        StudyPlanId = item.StudyPlanId,
        MonthlyGrossAmount = item.MonthlyGrossAmount,
        Currency = item.Currency,
        ValidFrom = item.ValidFrom,
        ValidTo = item.ValidTo,
        ChangeReason = item.ChangeReason
    };

    private static StudentBillingAgreementDto MapAgreement(StudentBillingAgreement item) => new()
    {
        Id = item.Id,
        StudentProfileId = item.StudentProfileId,
        StudyPlanId = item.StudyPlanId,
        StudyPlanName = item.StudyPlan?.Name ?? string.Empty,
        InstallmentCount = item.InstallmentCount,
        FirstBillingMonth = item.FirstBillingMonth,
        DueDayOfMonth = item.DueDayOfMonth,
        EndDate = item.EndDate,
        Status = (int)item.Status,
        PayerName = item.PayerName,
        PayerNip = item.PayerNip,
        PayerAddress = item.PayerAddress,
        PayerEmail = item.PayerEmail
    };

    private static TuitionDiscountRequestDto MapDiscount(TuitionDiscountRequest item) => new()
    {
        Id = item.Id,
        StudentProfileId = item.StudentProfileId,
        StudentName = item.StudentProfile is null
            ? string.Empty
            : string.Join(" ", new[] { item.StudentProfile.FirstName, item.StudentProfile.LastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))),
        AgreementId = item.StudentBillingAgreementId,
        Category = (int)item.Category,
        Justification = item.Justification,
        RequestedType = (int)item.RequestedType,
        RequestedValue = item.RequestedValue,
        RequestedValidFrom = item.RequestedValidFrom,
        RequestedValidTo = item.RequestedValidTo,
        Status = (int)item.Status,
        StatusLabel = GetDiscountStatusLabel(item.Status),
        ApprovedType = item.ApprovedType.HasValue ? (int)item.ApprovedType.Value : null,
        ApprovedValue = item.ApprovedValue,
        ApprovedValidFrom = item.ApprovedValidFrom,
        ApprovedValidTo = item.ApprovedValidTo,
        DecisionComment = item.DecisionComment,
        HasAttachment = !string.IsNullOrWhiteSpace(item.AttachmentPath),
        SubmittedAt = item.SubmittedAt,
        DecidedAt = item.DecidedAt
    };

    private static string GetChargeStatusLabel(StudentChargeStatus status) => status switch
    {
        StudentChargeStatus.Pending => "Do zapłaty",
        StudentChargeStatus.Paid => "Opłacona",
        StudentChargeStatus.Overdue => "Zaległa",
        StudentChargeStatus.Cancelled => "Anulowana",
        _ => "Nieznany"
    };

    private static string GetDiscountStatusLabel(TuitionDiscountRequestStatus status) => status switch
    {
        TuitionDiscountRequestStatus.Draft => "Szkic",
        TuitionDiscountRequestStatus.Submitted => "Złożony",
        TuitionDiscountRequestStatus.Approved => "Zatwierdzony",
        TuitionDiscountRequestStatus.Rejected => "Odrzucony",
        TuitionDiscountRequestStatus.Withdrawn => "Wycofany",
        _ => "Nieznany"
    };
}
