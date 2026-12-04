namespace Sklep.Services.Invoicing;

public readonly record struct VatAmounts(decimal Net, decimal Vat, decimal Gross);

public static class VatCalculator
{
    public static VatAmounts FromGross(decimal gross, decimal vatRatePercent)
    {
        if (vatRatePercent <= 0)
        {
            var roundedGross = RoundMoney(gross);
            return new VatAmounts(roundedGross, 0m, roundedGross);
        }

        var factor = 1m + (vatRatePercent / 100m);
        var net = RoundMoney(gross / factor);
        var roundedGrossAmount = RoundMoney(gross);
        var vat = roundedGrossAmount - net;
        return new VatAmounts(net, vat, roundedGrossAmount);
    }

    public static IReadOnlyList<VatAmounts> SplitGrossLines(
        IReadOnlyList<decimal> grossLines,
        decimal vatRatePercent)
    {
        if (grossLines.Count == 0)
        {
            return [];
        }

        var amounts = grossLines.Select(gross => FromGross(gross, vatRatePercent)).ToList();
        var expectedGross = RoundMoney(grossLines.Sum());
        var actualGross = amounts.Sum(item => item.Gross);
        var grossDelta = expectedGross - actualGross;
        if (grossDelta != 0)
        {
            var last = amounts[^1];
            amounts[^1] = last with { Gross = last.Gross + grossDelta, Vat = last.Vat + grossDelta };
        }

        var expectedNet = FromGross(expectedGross, vatRatePercent).Net;
        var actualNet = amounts.Sum(item => item.Net);
        var netDelta = expectedNet - actualNet;
        if (netDelta != 0)
        {
            var last = amounts[^1];
            amounts[^1] = last with
            {
                Net = last.Net + netDelta,
                Vat = last.Gross - (last.Net + netDelta)
            };
        }

        return amounts;
    }

    public static decimal RoundMoney(decimal value)
    {
        return Math.Round(value, 2, MidpointRounding.AwayFromZero);
    }
}
