using System.Globalization;
using Microsoft.Extensions.Options;
using Sklep.Models.DTO.Orders;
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

    public Task<StripeCheckoutResult> CreateCheckoutSessionAsync(OrderFormDto order)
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
            SuccessUrl = BuildUrl(_checkoutOptions.StripeSuccessUrl, order),
            CancelUrl = BuildUrl(_checkoutOptions.StripeCancelUrl, order),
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
}
