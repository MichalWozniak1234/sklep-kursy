using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Czesne: umowy, naliczenia miesieczne, wnioski o znizki oraz platnosci i faktury
/// powiazane z naliczeniami (a nie z zamowieniami).
/// </summary>
internal static class BillingPhase
{
    public static void Run(GeneratorContext context)
    {
        context.Writer.Write(Agreements(context), "StudentBillingAgreements");
        context.Writer.Write(Charges(context), "StudentCharges");
        context.Writer.Write(DiscountRequests(context), "TuitionDiscountRequests");
        context.Writer.Write(ChargePayments(context), "Payments (czesne)");
        context.Writer.Write(ChargeInvoices(context), "Invoices (czesne)");
        context.Writer.Write(ChargeInvoiceLines(context), "InvoiceLines (czesne)");
    }

    private static int ChargePaymentCount(VolumeProfile profile) => profile.Orders / 8;

    private static int ChargeInvoiceCount(VolumeProfile profile) => profile.Orders / 8;

    private static IEnumerable<StudentBillingAgreement> Agreements(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.BillingAgreements, index =>
        {
            var student = (index - 1) % profile.Students + 1;
            var firstMonth = new DateOnly(fake.Now.Year - index % 5 - 1, 10, 1);

            var entity = new StudentBillingAgreement
            {
                Id = index,
                StudentProfileId = student,
                StudyPlanId = (index - 1) % profile.StudyPlans + 1,
                InstallmentCount = VolumeProfile.InstallmentsPerAgreement,
                FirstBillingMonth = firstMonth,
                DueDayOfMonth = 10,
                EndDate = firstMonth.AddMonths(VolumeProfile.InstallmentsPerAgreement),
                Status = (index % 12) switch
                {
                    0 => BillingAgreementStatus.Closed,
                    1 => BillingAgreementStatus.Suspended,
                    2 => BillingAgreementStatus.Draft,
                    _ => BillingAgreementStatus.Active
                },
                PayerKind = index % 8 == 0 ? InvoiceBuyerKind.Company : InvoiceBuyerKind.Person,
                PayerName = $"{fake.FirstName(index % 2 == 0)} {fake.LastName(index % 2 == 0)}",
                PayerNip = index % 8 == 0 ? fake.Nip() : string.Empty,
                PayerAddress = $"{fake.Street()} {fake.Next(1, 100)}, {fake.PostalCode()} {fake.City()}",
                PayerEmail = $"perfstudent{student:D7}@perf.local"
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<StudentCharge> Charges(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;
        var id = 0;

        for (var agreement = 1; agreement <= profile.BillingAgreements; agreement++)
        {
            var student = (agreement - 1) % profile.Students + 1;
            var firstMonth = new DateOnly(fake.Now.Year - agreement % 5 - 1, 10, 1);
            var baseAmount = 500m + agreement % 10 * 75m;

            for (var installment = 1; installment <= VolumeProfile.InstallmentsPerAgreement; installment++)
            {
                // Indeks unikalny (umowa, rok, miesiac) - kolejne raty to kolejne miesiace.
                var month = firstMonth.AddMonths(installment - 1);
                var dueDate = new DateOnly(month.Year, month.Month, 10);
                var status = StatusFor(agreement + installment, dueDate, fake.Now);
                var hasDiscount = agreement % 6 == 0;
                var discountValue = hasDiscount ? 10m : 0m;
                var finalAmount = hasDiscount
                    ? Math.Round(baseAmount * (1m - discountValue / 100m), 2)
                    : baseAmount;

                var entity = new StudentCharge
                {
                    Id = ++id,
                    StudentBillingAgreementId = agreement,
                    StudentProfileId = student,
                    BillingYear = month.Year,
                    BillingMonth = month.Month,
                    InstallmentNumber = installment,
                    DueDate = dueDate,
                    BaseAmount = baseAmount,
                    DiscountType = hasDiscount ? TuitionDiscountType.Percentage : null,
                    DiscountValue = discountValue,
                    FinalAmount = finalAmount,
                    Currency = "PLN",
                    Status = status,
                    PaidAt = status == StudentChargeStatus.Paid
                        ? dueDate.ToDateTime(new TimeOnly(12, 0)).AddDays(-fake.Next(0, 9))
                        : null
                };
                fake.Stamp(entity, dueDate.ToDateTime(TimeOnly.MinValue).AddDays(-20));
                yield return entity;
            }
        }
    }

    private static StudentChargeStatus StatusFor(int seed, DateOnly dueDate, DateTime now)
    {
        // Naliczenia z przyszlosci nie moga byc przeterminowane.
        if (dueDate.ToDateTime(TimeOnly.MinValue) > now)
        {
            return StudentChargeStatus.Pending;
        }

        return (seed % 10) switch
        {
            0 => StudentChargeStatus.Overdue,
            1 => StudentChargeStatus.Cancelled,
            2 => StudentChargeStatus.Pending,
            _ => StudentChargeStatus.Paid
        };
    }

    private static IEnumerable<TuitionDiscountRequest> DiscountRequests(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.TuitionDiscountRequests, index =>
        {
            var agreement = (index - 1) % profile.BillingAgreements + 1;
            var student = (agreement - 1) % profile.Students + 1;
            var status = (TuitionDiscountRequestStatus)(index % 5);
            var isDecided = status is TuitionDiscountRequestStatus.Approved or TuitionDiscountRequestStatus.Rejected;
            var validFrom = new DateOnly(fake.Now.Year - index % 3 - 1, 10, 1);

            var entity = new TuitionDiscountRequest
            {
                Id = index,
                StudentProfileId = student,
                StudentBillingAgreementId = agreement,
                Category = (TuitionDiscountCategory)(index % 4),
                Justification = fake.Text(15, 90),
                RequestedType = index % 2 == 0 ? TuitionDiscountType.Percentage : TuitionDiscountType.FixedAmount,
                RequestedValue = index % 2 == 0 ? 15m : 150m,
                RequestedValidFrom = validFrom,
                RequestedValidTo = validFrom.AddYears(1),
                AttachmentPath = $"tuition-discounts/wniosek-{index:D7}.pdf",
                AttachmentFileName = $"wniosek-{index:D7}.pdf",
                AttachmentContentType = "application/pdf",
                Status = status,
                ApprovedType = status == TuitionDiscountRequestStatus.Approved
                    ? TuitionDiscountType.Percentage
                    : null,
                ApprovedValue = status == TuitionDiscountRequestStatus.Approved ? 10m : null,
                ApprovedValidFrom = status == TuitionDiscountRequestStatus.Approved ? validFrom : null,
                ApprovedValidTo = status == TuitionDiscountRequestStatus.Approved ? validFrom.AddYears(1) : null,
                DecisionComment = isDecided ? fake.Text(3, 20) : string.Empty,
                DecidedByUserId = null,
                DecidedAt = isDecided ? fake.PastDate(2) : null,
                SubmittedAt = status == TuitionDiscountRequestStatus.Draft ? null : fake.PastDate(3)
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<Payment> ChargePayments(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;
        // Identyfikatory kontynuuja numeracje po platnosciach zamowien.
        var idOffset = profile.Orders;
        var totalCharges = profile.StudentCharges;

        return DictionaryPhase.Sequence(ChargePaymentCount(profile), index =>
        {
            var chargeId = (int)((index - 1) % totalCharges) + 1;
            var paidAt = fake.PastDate(context.YearsBack);

            var entity = new Payment
            {
                Id = idOffset + index,
                // Dokladnie jedno zrodlo - tu naliczenie czesnego, nie zamowienie.
                OrderId = null,
                StudentChargeId = chargeId,
                Provider = "przelewy24",
                ProviderPaymentId = $"pi_perf_chg_{index:D10}",
                // Indeks unikalny (naliczenie, referencja) - referencja jest globalnie unikalna.
                TransactionReference = $"TRX-CHG-{index:D10}",
                Amount = 500m + index % 10 * 75m,
                Currency = "PLN",
                Status = PaymentStatus.Succeeded,
                PaidAt = paidAt
            };
            fake.Stamp(entity, paidAt);
            return entity;
        });
    }

    private static IEnumerable<Invoice> ChargeInvoices(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;
        var idOffset = CommercePhase.OrderInvoiceCount(profile);
        var totalCharges = profile.StudentCharges;

        return DictionaryPhase.Sequence(ChargeInvoiceCount(profile), index =>
        {
            var invoiceId = idOffset + index;
            var chargeId = (int)((index - 1) % totalCharges) + 1;
            var net = 450m + index % 10 * 60m;
            var vat = Math.Round(net * 0.23m, 2);

            var entity = new Invoice
            {
                Id = invoiceId,
                OrderId = null,
                // Indeks unikalny filtrowany na StudentChargeId - jedna faktura na naliczenie.
                StudentChargeId = chargeId,
                PaymentId = null,
                InvoiceNumber = $"FV/PERF/{invoiceId:D9}",
                IssueYear = InvoiceNumbering.YearFor(invoiceId, fake.Now.Year, context.YearsBack),
                SequenceNumber = invoiceId,
                IssuedAt = fake.PastDate(context.YearsBack),
                SaleDate = fake.PastDate(context.YearsBack),
                SellerName = "Sklep Kursy",
                SellerNip = "0000000000",
                SellerAddress = "ul. Przykladowa 1, 00-001 Warszawa",
                SellerBankAccount = "PL61109010140000071219812874",
                BuyerKind = InvoiceBuyerKind.Person,
                BuyerName = $"{fake.FirstName(true)} {fake.LastName(true)}",
                BuyerNip = string.Empty,
                BuyerAddress = $"{fake.Street()} {fake.Next(1, 100)}, {fake.PostalCode()} {fake.City()}",
                BuyerEmail = $"perfstudent{index % Math.Max(1, profile.Students) + 1:D7}@perf.local",
                NetAmount = net,
                VatAmount = vat,
                GrossAmount = net + vat,
                Currency = "PLN",
                VatRate = 23m,
                KsefStatus = KsefStatus.None,
                KsefNumber = string.Empty,
                KsefReference = string.Empty
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<InvoiceLine> ChargeInvoiceLines(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;
        var invoiceOffset = CommercePhase.OrderInvoiceCount(profile);
        var orderInvoiceLines = CountOrderInvoiceLines(profile);
        var id = orderInvoiceLines;

        for (var index = 1; index <= ChargeInvoiceCount(profile); index++)
        {
            var entity = new InvoiceLine
            {
                Id = ++id,
                InvoiceId = invoiceOffset + index,
                OrderItemId = null,
                Name = "Czesne - rata miesieczna",
                Quantity = 1,
                UnitNetAmount = 450m,
                UnitGrossAmount = 553.50m,
                LineNetAmount = 450m,
                LineVatAmount = 103.50m,
                LineGrossAmount = 553.50m,
                VatRate = 23m
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            yield return entity;
        }
    }

    /// <summary>
    /// Odtwarza liczbe pozycji faktur zamowien, zeby kontynuowac numeracje bez kolizji.
    /// </summary>
    private static int CountOrderInvoiceLines(VolumeProfile profile)
    {
        var invoices = CommercePhase.OrderInvoiceCount(profile);
        var total = 0;

        for (var invoiceId = 1; invoiceId <= invoices; invoiceId++)
        {
            total += invoiceId % 3 == 0 ? 3 : 2;
        }

        return total;
    }
}
