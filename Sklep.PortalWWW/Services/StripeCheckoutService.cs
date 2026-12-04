using System.Globalization;
using Microsoft.Extensions.Options;
using Sklep.Models.DTO.Orders;
using Sklep.Models.DTO.StudentBilling;
using Sklep.Models.Options;
using Stripe.Checkout;
using Stripe;

namespace Sklep.PortalWWW.Services;

public sealed record StripeCheckoutResult(string SessionId, string SessionUrl);

public sealed class StripeCheckoutService
{
    private readonly PortalCheckoutOptions _checkoutOptions;

    public StripeCheckoutService(IOptions<PortalCheckoutOptions> checkoutOptions)
    {
        _checkoutOptions = checkoutOptions.Value;
    }

    public Task<StripeCheckoutResult> CreateCheckoutSessionAsync(
        OrderFormDto order,
        string? successUrl = null,
        string? cancelUrl = null)
    {
        var secretKey = GetStripeSecretKey();
        if (string.IsNullOrWhiteSpace(secretKey))
        {
            throw new InvalidOperationException(
                "Stripe nie jest skonfigurowany. Ustaw STRIPE_SECRET_KEY albo PortalCheckout:StripeSecretKey.");
        }

        StripeConfiguration.ApiKey = secretKey.Trim();

        var amountInMinorUnits = (long)Math.Round(order.TotalAmount * 100m, MidpointRounding.AwayFromZero);
        if (amountInMinorUnits <= 0)
        {
            throw new InvalidOperationException("Nieprawidlowa kwota zamowienia dla Stripe.");
        }

        var sessionService = new SessionService();
        var session = sessionService.Create(new SessionCreateOptions
        {
            Mode = "payment",
            Locale = "pl",
            ClientReferenceId = order.OrderNumber,
            SuccessUrl = BuildUrl(string.IsNullOrWhiteSpace(successUrl) ? _checkoutOptions.StripeSuccessUrl : successUrl, order),
            CancelUrl = BuildUrl(string.IsNullOrWhiteSpace(cancelUrl) ? _checkoutOptions.StripeCancelUrl : cancelUrl, order),
            Metadata = new Dictionary<string, string>
            {
                ["orderId"] = order.Id.ToString(CultureInfo.InvariantCulture),
                ["orderNumber"] = order.OrderNumber,
                ["buyerEmail"] = order.BuyerEmail
            },
            PaymentMethodTypes = ["card"],
            LineItems =
            [
                new SessionLineItemOptions
                {
                    Quantity = 1,
                    PriceData = new SessionLineItemPriceDataOptions
                    {
                        Currency = string.IsNullOrWhiteSpace(order.Currency)
                            ? "pln"
                            : order.Currency.Trim().ToLowerInvariant(),
                        UnitAmount = amountInMinorUnits,
                        ProductData = new SessionLineItemPriceDataProductDataOptions
                        {
                            Name = $"Zamowienie {order.OrderNumber}",
                            Description = string.Join(
                                ", ",
                                order.Items.Select(item => item.CourseCode).Where(value => !string.IsNullOrWhiteSpace(value)))
                        }
                    }
                }
            ]
        });

        if (string.IsNullOrWhiteSpace(session.Url))
        {
            throw new InvalidOperationException("Stripe nie zwrocil adresu checkoutu.");
        }

        return Task.FromResult(new StripeCheckoutResult(session.Id, session.Url));
    }

    public Task<StripeCheckoutResult> CreateStudentChargeCheckoutSessionAsync(StudentChargeDto charge)
    {
        var secretKey = GetStripeSecretKey();
        if (string.IsNullOrWhiteSpace(secretKey))
        {
            throw new InvalidOperationException("Stripe nie jest skonfigurowany.");
        }

        StripeConfiguration.ApiKey = secretKey.Trim();
        var amount = (long)Math.Round(charge.FinalAmount * 100m, MidpointRounding.AwayFromZero);
        if (amount <= 0)
        {
            throw new InvalidOperationException("Nieprawidłowa kwota raty.");
        }

        var baseUrl = GetFrontendBaseUrl();
        var session = new SessionService().Create(new SessionCreateOptions
        {
            Mode = "payment",
            Locale = "pl",
            ClientReferenceId = $"student-charge-{charge.Id}",
            SuccessUrl = $"{baseUrl}/#student-payments?status=success&chargeId={charge.Id}&session_id={{CHECKOUT_SESSION_ID}}",
            CancelUrl = $"{baseUrl}/#student-payments?status=cancelled&chargeId={charge.Id}",
            Metadata = new Dictionary<string, string>
            {
                ["sourceType"] = "studentCharge",
                ["chargeId"] = charge.Id.ToString(CultureInfo.InvariantCulture)
            },
            PaymentMethodTypes = ["card"],
            LineItems =
            [
                new SessionLineItemOptions
                {
                    Quantity = 1,
                    PriceData = new SessionLineItemPriceDataOptions
                    {
                        Currency = charge.Currency.ToLowerInvariant(),
                        UnitAmount = amount,
                        ProductData = new SessionLineItemPriceDataProductDataOptions
                        {
                            Name = $"Czesne za {charge.BillingMonth:D2}/{charge.BillingYear:D4}"
                        }
                    }
                }
            ]
        });
        return string.IsNullOrWhiteSpace(session.Url)
            ? throw new InvalidOperationException("Stripe nie zwrócił adresu checkoutu.")
            : Task.FromResult(new StripeCheckoutResult(session.Id, session.Url));
    }

    private string GetStripeSecretKey()
    {
        if (!string.IsNullOrWhiteSpace(_checkoutOptions.StripeSecretKey))
        {
            return _checkoutOptions.StripeSecretKey;
        }

        return Environment.GetEnvironmentVariable("STRIPE_SECRET_KEY") ?? string.Empty;
    }

    private static string BuildUrl(string template, OrderFormDto order)
    {
        if (string.IsNullOrWhiteSpace(template))
        {
            throw new InvalidOperationException("Stripe nie ma skonfigurowanego adresu powrotu.");
        }

        return template
            .Replace("{ORDER_NUMBER}", Uri.EscapeDataString(order.OrderNumber))
            .Replace("{ORDER_ID}", Uri.EscapeDataString(order.Id.ToString(CultureInfo.InvariantCulture)));
    }

    private string GetFrontendBaseUrl()
    {
        if (Uri.TryCreate(_checkoutOptions.StripeSuccessUrl, UriKind.Absolute, out var uri))
        {
            return uri.GetLeftPart(UriPartial.Authority);
        }

        return "http://localhost:5174";
    }
}
