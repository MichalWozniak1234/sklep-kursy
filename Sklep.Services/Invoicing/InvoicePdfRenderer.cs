using System.Globalization;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Sklep.Models.DTO.Invoices;

namespace Sklep.Services.Invoicing;

public static class InvoicePdfRenderer
{
    private static readonly CultureInfo Polish = CultureInfo.GetCultureInfo("pl-PL");

    public static byte[] Render(InvoiceDocumentDto invoice)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(40);
                page.DefaultTextStyle(text => text.FontSize(10).FontFamily("Arial"));

                page.Header().Element(header => ComposeHeader(header, invoice));
                page.Content().Element(content => ComposeContent(content, invoice));
                page.Footer().AlignCenter().Text(text =>
                {
                    text.Span("Dokument wygenerowany elektronicznie. ");
                    text.Span(invoice.KsefStatusLabel);
                    text.Span("  ·  strona ");
                    text.CurrentPageNumber();
                    text.Span("/");
                    text.TotalPages();
                });
            });
        }).GeneratePdf();
    }

    private static void ComposeHeader(IContainer container, InvoiceDocumentDto invoice)
    {
        container.Column(column =>
        {
            column.Item().Row(row =>
            {
                row.RelativeItem().Column(left =>
                {
                    left.Item().Text("FAKTURA VAT").FontSize(20).Bold();
                    left.Item().Text($"Nr {invoice.InvoiceNumber}").FontSize(12).Bold();
                });
                row.ConstantItem(220).Column(right =>
                {
                    right.Item().AlignRight().Text($"Data wystawienia: {invoice.IssuedAt.ToLocalTime():dd.MM.yyyy}");
                    right.Item().AlignRight().Text($"Data sprzedaży: {invoice.SaleDate.ToLocalTime():dd.MM.yyyy}");
                    right.Item().AlignRight().Text($"Zamówienie: {invoice.OrderNumber}");
                });
            });
            column.Item().PaddingTop(8).LineHorizontal(1).LineColor(Colors.Grey.Medium);
        });
    }

    private static void ComposeContent(IContainer container, InvoiceDocumentDto invoice)
    {
        container.PaddingTop(16).Column(column =>
        {
            column.Spacing(14);

            column.Item().Row(row =>
            {
                row.RelativeItem().Element(box => PartyBox(box, "Sprzedawca", invoice.SellerName, invoice.SellerNip, invoice.SellerAddress, null));
                row.ConstantItem(24);
                row.RelativeItem().Element(box => PartyBox(box, "Nabywca", invoice.BuyerName, invoice.BuyerNip, invoice.BuyerAddress, invoice.BuyerEmail));
            });

            column.Item().Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.ConstantColumn(28);
                    columns.RelativeColumn(4);
                    columns.ConstantColumn(36);
                    columns.ConstantColumn(52);
                    columns.RelativeColumn(2);
                    columns.RelativeColumn(2);
                    columns.RelativeColumn(2);
                    columns.RelativeColumn(2);
                });

                table.Header(header =>
                {
                    header.Cell().Element(HeaderCell).Text("Lp.");
                    header.Cell().Element(HeaderCell).Text("Nazwa");
                    header.Cell().Element(HeaderCell).AlignRight().Text("Ilość");
                    header.Cell().Element(HeaderCell).AlignRight().Text("VAT");
                    header.Cell().Element(HeaderCell).AlignRight().Text("Cena netto");
                    header.Cell().Element(HeaderCell).AlignRight().Text("Netto");
                    header.Cell().Element(HeaderCell).AlignRight().Text("VAT kwota");
                    header.Cell().Element(HeaderCell).AlignRight().Text("Brutto");
                });

                var index = 1;
                foreach (var line in invoice.Lines)
                {
                    table.Cell().Element(BodyCell).Text(index.ToString(Polish));
                    table.Cell().Element(BodyCell).Text(line.Name);
                    table.Cell().Element(BodyCell).AlignRight().Text(line.Quantity.ToString(Polish));
                    table.Cell().Element(BodyCell).AlignRight().Text($"{line.VatRate.ToString("0.##", Polish)}%");
                    table.Cell().Element(BodyCell).AlignRight().Text(Money(line.UnitNetAmount, invoice.Currency));
                    table.Cell().Element(BodyCell).AlignRight().Text(Money(line.LineNetAmount, invoice.Currency));
                    table.Cell().Element(BodyCell).AlignRight().Text(Money(line.LineVatAmount, invoice.Currency));
                    table.Cell().Element(BodyCell).AlignRight().Text(Money(line.LineGrossAmount, invoice.Currency));
                    index++;
                }
            });

            column.Item().AlignRight().Width(280).Table(table =>
            {
                table.ColumnsDefinition(columns =>
                {
                    columns.RelativeColumn();
                    columns.RelativeColumn();
                });

                AddTotalRow(table, "Razem netto", Money(invoice.NetAmount, invoice.Currency));
                AddTotalRow(table, $"VAT {invoice.VatRate.ToString("0.##", Polish)}%", Money(invoice.VatAmount, invoice.Currency));
                AddTotalRow(table, "Razem brutto", Money(invoice.GrossAmount, invoice.Currency), bold: true);
            });

            if (!string.IsNullOrWhiteSpace(invoice.SellerBankAccount))
            {
                column.Item().Text($"Numer konta: {invoice.SellerBankAccount}");
            }

            column.Item().Text("Sposób zapłaty: płatność elektroniczna (opłacono).");
        });
    }

    private static void PartyBox(
        IContainer container,
        string title,
        string name,
        string nip,
        string address,
        string? email)
    {
        container.Border(1).BorderColor(Colors.Grey.Lighten1).Padding(10).Column(column =>
        {
            column.Item().Text(title).FontSize(9).Bold().FontColor(Colors.Grey.Darken1);
            column.Item().PaddingTop(4).Text(name).Bold();
            if (!string.IsNullOrWhiteSpace(nip))
            {
                column.Item().Text($"NIP: {nip}");
            }

            if (!string.IsNullOrWhiteSpace(address))
            {
                column.Item().Text(address);
            }

            if (!string.IsNullOrWhiteSpace(email))
            {
                column.Item().Text(email);
            }
        });
    }

    private static void AddTotalRow(TableDescriptor table, string label, string value, bool bold = false)
    {
        table.Cell().PaddingVertical(2).Text(text =>
        {
            if (bold)
            {
                text.Span(label).Bold();
            }
            else
            {
                text.Span(label);
            }
        });
        table.Cell().PaddingVertical(2).AlignRight().Text(text =>
        {
            if (bold)
            {
                text.Span(value).Bold();
            }
            else
            {
                text.Span(value);
            }
        });
    }

    private static IContainer HeaderCell(IContainer container)
    {
        return container.Background(Colors.Grey.Lighten3).Padding(4).DefaultTextStyle(text => text.SemiBold());
    }

    private static IContainer BodyCell(IContainer container)
    {
        return container.BorderBottom(0.5f).BorderColor(Colors.Grey.Lighten2).PaddingVertical(5).PaddingHorizontal(4);
    }

    private static string Money(decimal amount, string currency)
    {
        return $"{amount.ToString("N2", Polish)} {currency}";
    }
}
