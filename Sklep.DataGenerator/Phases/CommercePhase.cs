using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Zamowienia, pozycje, platnosci i faktury zwiazane ze sklepem.
/// Faktury i platnosci czesnego powstaja dopiero w <see cref="BillingPhase"/>,
/// bo ograniczenia CK_Payments_ExactlyOneSource i CK_Invoices_ExactlyOneSource
/// wymagaja dokladnie jednego zrodla: zamowienia albo naliczenia.
/// </summary>
internal static class CommercePhase
{
    private static readonly OrderStatus[] StatusPool =
    [
        OrderStatus.Paid, OrderStatus.Paid, OrderStatus.Paid, OrderStatus.Paid,
        OrderStatus.Completed, OrderStatus.Completed, OrderStatus.Completed,
        OrderStatus.PendingPayment, OrderStatus.Cancelled, OrderStatus.Draft,
        OrderStatus.Refunded
    ];

    /// <summary>Liczba faktur wystawionych do zamowien - reszta puli trafia do czesnego.</summary>
    public static int OrderInvoiceCount(VolumeProfile profile) => profile.Orders * 3 / 4;

    public static void Run(GeneratorContext context)
    {
        context.Writer.Write(Orders(context), "Orders");
        context.Writer.Write(OrderItems(context), "OrderItems");
        context.Writer.Write(OrderPayments(context), "Payments (zamowienia)");
        context.Writer.Write(OrderInvoices(context), "Invoices (zamowienia)");
        context.Writer.Write(OrderInvoiceLines(context), "InvoiceLines (zamowienia)");
    }

    private static IEnumerable<Order> Orders(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.Orders, orderId =>
        {
            var status = StatusPool[orderId % StatusPool.Length];
            var orderedAt = fake.PastDate(context.YearsBack);
            var subtotal = 300m + orderId % 80 * 55m;
            var discount = orderId % 7 == 0 ? Math.Round(subtotal * 0.1m, 2) : 0m;

            var entity = new Order
            {
                Id = orderId,
                OrderNumber = $"ORD-PERF-{orderId:D9}",
                UserId = layout.CustomerUserId(layout.CustomerOfOrder(orderId)),
                BuyerProfileId = layout.BuyerProfileOfOrder(orderId),
                Status = status,
                Currency = "PLN",
                SubtotalAmount = subtotal,
                DiscountAmount = discount,
                TotalAmount = subtotal - discount,
                OrderedAt = orderedAt,
                PaidAt = status is OrderStatus.Paid or OrderStatus.Completed
                    ? orderedAt.AddMinutes(fake.Next(1, 4320))
                    : null
            };
            fake.Stamp(entity, orderedAt, isDeleted: fake.Chance(0.02));
            return entity;
        });
    }

    private static IEnumerable<OrderItem> OrderItems(GeneratorContext context)
    {
        var layout = context.Layout;
        var fake = context.Fake;

        for (var orderItemId = 1; orderItemId <= layout.TotalOrderItems; orderItemId++)
        {
            var orderId = DataLayout.OrderOfOrderItem(orderItemId);
            var courseId = layout.CourseOfOrderItem(orderItemId);
            var unitPrice = 300m + courseId % 60 * 45m;

            var entity = new OrderItem
            {
                Id = orderItemId,
                OrderId = orderId,
                CourseId = courseId,
                Quantity = 1,
                UnitPrice = unitPrice,
                LineTotal = unitPrice,
                CourseCodeSnapshot = $"K-{courseId:D7}",
                CourseTitleSnapshot = fake.SubjectTitle(),
                SemesterNameSnapshot = $"Semestr {courseId % context.Profile.Semesters + 1}",
                LecturerSnapshot = $"{fake.FirstName(false)} {fake.LastName(false)}",
                DeliveryModeSnapshot = "Stacjonarnie",
                StartDateSnapshot = fake.PastDate(context.YearsBack),
                EndDateSnapshot = fake.PastDate(1)
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            yield return entity;
        }
    }

    private static IEnumerable<Payment> OrderPayments(GeneratorContext context)
    {
        var fake = context.Fake;

        return DictionaryPhase.Sequence(context.Profile.Orders, orderId =>
        {
            var paidAt = fake.PastDate(context.YearsBack);
            var status = (orderId % 11) switch
            {
                0 => PaymentStatus.Failed,
                1 => PaymentStatus.Pending,
                2 => PaymentStatus.Refunded,
                _ => PaymentStatus.Succeeded
            };

            var entity = new Payment
            {
                Id = orderId,
                // Dokladnie jedno zrodlo - wymaganie CK_Payments_ExactlyOneSource.
                OrderId = orderId,
                StudentChargeId = null,
                Provider = orderId % 3 == 0 ? "stripe" : "przelewy24",
                ProviderPaymentId = $"pi_perf_{orderId:D10}",
                TransactionReference = $"TRX-ORD-{orderId:D10}",
                Amount = 300m + orderId % 80 * 55m,
                Currency = "PLN",
                Status = status,
                PaidAt = status == PaymentStatus.Succeeded ? paidAt : null
            };
            fake.Stamp(entity, paidAt);
            return entity;
        });
    }

    private static IEnumerable<Invoice> OrderInvoices(GeneratorContext context)
    {
        var fake = context.Fake;
        var count = OrderInvoiceCount(context.Profile);

        return DictionaryPhase.Sequence(count, invoiceId =>
        {
            var net = 300m + invoiceId % 80 * 55m;
            var vat = Math.Round(net * 0.23m, 2);

            var entity = new Invoice
            {
                Id = invoiceId,
                // Indeks unikalny filtrowany na OrderId - jedna faktura na zamowienie.
                OrderId = invoiceId,
                StudentChargeId = null,
                PaymentId = invoiceId,
                InvoiceNumber = $"FV/PERF/{invoiceId:D9}",
                IssueYear = InvoiceNumbering.YearFor(invoiceId, fake.Now.Year, context.YearsBack),
                SequenceNumber = invoiceId,
                IssuedAt = fake.PastDate(context.YearsBack),
                SaleDate = fake.PastDate(context.YearsBack),
                SellerName = "Sklep Kursy",
                SellerNip = "0000000000",
                SellerAddress = "ul. Przykladowa 1, 00-001 Warszawa",
                SellerBankAccount = "PL61109010140000071219812874",
                BuyerKind = invoiceId % 6 == 0 ? InvoiceBuyerKind.Company : InvoiceBuyerKind.Person,
                BuyerName = $"{fake.FirstName(true)} {fake.LastName(true)}",
                BuyerNip = invoiceId % 6 == 0 ? fake.Nip() : string.Empty,
                BuyerAddress = $"{fake.Street()} {fake.Next(1, 100)}, {fake.PostalCode()} {fake.City()}",
                BuyerEmail = $"perfcustomer{invoiceId % Math.Max(1, context.Profile.Customers) + 1:D7}@perf.local",
                NetAmount = net,
                VatAmount = vat,
                GrossAmount = net + vat,
                Currency = "PLN",
                VatRate = 23m,
                KsefStatus = invoiceId % 4 == 0 ? KsefStatus.Accepted : KsefStatus.None,
                KsefNumber = invoiceId % 4 == 0 ? $"KSEF-{invoiceId:D12}" : string.Empty,
                KsefReference = string.Empty
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<InvoiceLine> OrderInvoiceLines(GeneratorContext context)
    {
        var fake = context.Fake;
        var invoices = OrderInvoiceCount(context.Profile);
        var id = 0;

        for (var invoiceId = 1; invoiceId <= invoices; invoiceId++)
        {
            var lines = invoiceId % 3 == 0 ? 3 : 2;

            for (var slot = 0; slot < lines; slot++)
            {
                var unitNet = 200m + slot * 90m;
                var unitGross = Math.Round(unitNet * 1.23m, 2);
                // Faktura odpowiada zamowieniu o tym samym numerze, wiec wiazemy
                // pozycje wylacznie z pozycjami tego zamowienia.
                var orderItemId = slot < DataLayout.ItemsPerOrder
                    ? (invoiceId - 1) * DataLayout.ItemsPerOrder + slot + 1
                    : (int?)null;

                var entity = new InvoiceLine
                {
                    Id = ++id,
                    InvoiceId = invoiceId,
                    OrderItemId = orderItemId,
                    Name = $"Kurs {invoiceId}-{slot + 1}",
                    Quantity = 1,
                    UnitNetAmount = unitNet,
                    UnitGrossAmount = unitGross,
                    LineNetAmount = unitNet,
                    LineVatAmount = unitGross - unitNet,
                    LineGrossAmount = unitGross,
                    VatRate = 23m
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }
}

internal static class InvoiceNumbering
{
    /// <summary>
    /// Rok wystawienia rozlozony po latach wstecz. Numer kolejny jest globalnie unikalny,
    /// wiec para (rok, numer) tez pozostaje unikalna niezaleznie od przydzielonego roku.
    /// </summary>
    public static int YearFor(int invoiceId, int currentYear, int yearsBack) =>
        currentYear - invoiceId % yearsBack;
}
