using System.Globalization;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Sklep.Data.Data;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;

namespace Sklep.Infrastructure.Services;

public class EmployeeEmailGenerator : IEmployeeEmailGenerator
{
    private readonly SklepDbContext _context;
    private readonly EmployeeEmailOptions _options;

    public EmployeeEmailGenerator(SklepDbContext context, IOptions<EmployeeEmailOptions> options)
    {
        _context = context;
        _options = options.Value;
    }

    public async Task<string> GenerateUniqueInstitutionalEmailAsync(string firstName, string lastName)
    {
        var domain = NormalizeDomain(_options.Domain);
        var localPartBase = BuildLocalPartBase(firstName, lastName);

        if (string.IsNullOrWhiteSpace(localPartBase))
        {
            throw new InvalidOperationException(
                "Nie udało się wygenerować maila uczelnianego — brak imienia i nazwiska.");
        }

        var suffix = 0;
        while (suffix < 10_000)
        {
            var candidateLocalPart = suffix == 0 ? localPartBase : $"{localPartBase}{suffix + 1}";
            var candidateEmail = $"{candidateLocalPart}@{domain}";

            var existsInWorkers = await _context.Workers
                .AsNoTracking()
                .AnyAsync(worker =>
                    !worker.IsDeleted &&
                    worker.InstitutionalEmail.ToLower() == candidateEmail.ToLower());

            var existsInUsers = await _context.Users
                .AsNoTracking()
                .AnyAsync(user =>
                    !user.IsDeleted &&
                    user.Email != null &&
                    user.Email.ToLower() == candidateEmail.ToLower());

            if (!existsInWorkers && !existsInUsers)
            {
                return candidateEmail;
            }

            suffix++;
        }

        throw new InvalidOperationException("Nie udało się wygenerować unikalnego maila uczelnianego.");
    }

    private static string NormalizeDomain(string domain)
    {
        var normalized = domain.Trim().ToLowerInvariant().TrimStart('@');
        if (string.IsNullOrWhiteSpace(normalized))
        {
            throw new InvalidOperationException("Brak konfiguracji domeny maila uczelnianego pracownika.");
        }

        return normalized;
    }

    private static string BuildLocalPartBase(string firstName, string lastName)
    {
        var normalizedFirstName = NormalizeNamePart(firstName);
        var normalizedLastName = NormalizeNamePart(lastName);

        if (string.IsNullOrWhiteSpace(normalizedLastName))
        {
            return normalizedFirstName;
        }

        if (string.IsNullOrWhiteSpace(normalizedFirstName))
        {
            return normalizedLastName;
        }

        return $"{normalizedFirstName[0]}{normalizedLastName}";
    }

    private static string NormalizeNamePart(string value)
    {
        var trimmed = value.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(trimmed))
        {
            return string.Empty;
        }

        var decomposed = trimmed.Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(decomposed.Length);

        foreach (var character in decomposed)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(character) == UnicodeCategory.NonSpacingMark)
            {
                continue;
            }

            if (char.IsLetterOrDigit(character))
            {
                builder.Append(character);
            }
        }

        return builder.ToString();
    }
}
