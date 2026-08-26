using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Syllabus;
using Sklep.Models.Requests.Syllabus;
using Sklep.Models.Syllabus;

namespace Sklep.Infrastructure.Repositories;

public class SyllabusTemplateRepository : BaseRepository, ISyllabusTemplateRepository
{
    public SyllabusTemplateRepository(SklepDbContext context) : base(context)
    {
    }

    public async Task<IList<SyllabusSectionDefinitionDto>> GetSectionDefinitionsAsync()
    {
        var items = await Context.SyllabusSectionDefinitions
            .AsNoTracking()
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Id)
            .ToListAsync();

        return items.Select(MapSection).ToList();
    }

    public async Task<SyllabusSectionDefinitionDto?> GetSectionDefinitionAsync(int id)
    {
        var item = await Context.SyllabusSectionDefinitions
            .AsNoTracking()
            .FirstOrDefaultAsync(definition => definition.Id == id);

        return item is null ? null : MapSection(item);
    }

    public async Task<SyllabusSectionDefinitionDto> CreateSectionDefinitionAsync(
        CreateSyllabusSectionDefinitionRequest request)
    {
        var title = ValidateTitle(request.Title);
        var definition = new SyllabusSectionDefinition
        {
            Key = BuildCustomKey(title),
            Title = title,
            Kind = SyllabusSectionKind.CustomRichText,
            SortOrder = request.SortOrder,
            IsSystem = false,
            IsEnabled = request.IsEnabled
        };

        Context.SyllabusSectionDefinitions.Add(definition);
        await Context.SaveChangesAsync();

        return await GetSectionDefinitionAsync(definition.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanej sekcji sylabusa.");
    }

    public async Task<SyllabusSectionDefinitionDto?> UpdateSectionDefinitionAsync(
        UpdateSyllabusSectionDefinitionRequest request)
    {
        var item = await Context.SyllabusSectionDefinitions
            .FirstOrDefaultAsync(definition => definition.Id == request.Id);

        if (item is null)
        {
            return null;
        }

        item.Title = ValidateTitle(request.Title);
        item.SortOrder = request.SortOrder;
        item.IsEnabled = request.IsEnabled;

        await Context.SaveChangesAsync();
        return await GetSectionDefinitionAsync(item.Id);
    }

    public async Task DeleteSectionDefinitionAsync(int id)
    {
        var item = await Context.SyllabusSectionDefinitions
            .FirstOrDefaultAsync(definition => definition.Id == id);

        if (item is null)
        {
            return;
        }

        if (item.IsSystem)
        {
            throw new InvalidOperationException("Nie można usunąć wbudowanej sekcji sylabusa.");
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    public async Task<IList<GradingScaleBandDto>> GetGradingScaleAsync()
    {
        var items = await Context.GradingScaleBands
            .AsNoTracking()
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.PointsFrom)
            .ToListAsync();

        return items.Select(MapBand).ToList();
    }

    public async Task<GradingScaleBandDto?> GetGradingScaleBandAsync(int id)
    {
        var item = await Context.GradingScaleBands
            .AsNoTracking()
            .FirstOrDefaultAsync(band => band.Id == id);

        return item is null ? null : MapBand(item);
    }

    public async Task<GradingScaleBandDto> CreateGradingScaleBandAsync(CreateGradingScaleBandRequest request)
    {
        ValidateBand(request);

        var band = new GradingScaleBand
        {
            PointsFrom = request.PointsFrom,
            PointsTo = request.PointsTo,
            GradeValue = request.GradeValue,
            ShortLabel = request.ShortLabel.Trim(),
            EctsEquivalent = request.EctsEquivalent.Trim(),
            NluEquivalent = request.NluEquivalent.Trim(),
            SortOrder = request.SortOrder
        };

        Context.GradingScaleBands.Add(band);
        await Context.SaveChangesAsync();

        return await GetGradingScaleBandAsync(band.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanego progu skali ocen.");
    }

    public async Task<GradingScaleBandDto?> UpdateGradingScaleBandAsync(UpdateGradingScaleBandRequest request)
    {
        var item = await Context.GradingScaleBands.FirstOrDefaultAsync(band => band.Id == request.Id);
        if (item is null)
        {
            return null;
        }

        ValidateBand(request);
        item.PointsFrom = request.PointsFrom;
        item.PointsTo = request.PointsTo;
        item.GradeValue = request.GradeValue;
        item.ShortLabel = request.ShortLabel.Trim();
        item.EctsEquivalent = request.EctsEquivalent.Trim();
        item.NluEquivalent = request.NluEquivalent.Trim();
        item.SortOrder = request.SortOrder;

        await Context.SaveChangesAsync();
        return await GetGradingScaleBandAsync(item.Id);
    }

    public async Task DeleteGradingScaleBandAsync(int id)
    {
        var item = await Context.GradingScaleBands.FirstOrDefaultAsync(band => band.Id == id);
        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    public async Task<IList<SyllabusDefaultRuleDto>> GetDefaultRulesAsync()
    {
        var items = await Context.SyllabusDefaultRules
            .AsNoTracking()
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Id)
            .ToListAsync();

        return items.Select(MapRule).ToList();
    }

    public async Task<SyllabusDefaultRuleDto?> GetDefaultRuleAsync(int id)
    {
        var item = await Context.SyllabusDefaultRules
            .AsNoTracking()
            .FirstOrDefaultAsync(rule => rule.Id == id);

        return item is null ? null : MapRule(item);
    }

    public async Task<SyllabusDefaultRuleDto> CreateDefaultRuleAsync(CreateSyllabusDefaultRuleRequest request)
    {
        var text = ValidateRule(request.Text);
        var rule = new SyllabusDefaultRule
        {
            Text = text,
            SortOrder = request.SortOrder
        };

        Context.SyllabusDefaultRules.Add(rule);
        await Context.SaveChangesAsync();

        return await GetDefaultRuleAsync(rule.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanej reguły zaliczenia.");
    }

    public async Task<SyllabusDefaultRuleDto?> UpdateDefaultRuleAsync(UpdateSyllabusDefaultRuleRequest request)
    {
        var item = await Context.SyllabusDefaultRules.FirstOrDefaultAsync(rule => rule.Id == request.Id);
        if (item is null)
        {
            return null;
        }

        item.Text = ValidateRule(request.Text);
        item.SortOrder = request.SortOrder;
        await Context.SaveChangesAsync();
        return await GetDefaultRuleAsync(item.Id);
    }

    public async Task DeleteDefaultRuleAsync(int id)
    {
        var item = await Context.SyllabusDefaultRules.FirstOrDefaultAsync(rule => rule.Id == id);
        if (item is null)
        {
            return;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
    }

    private static SyllabusSectionDefinitionDto MapSection(SyllabusSectionDefinition item) =>
        new()
        {
            Id = item.Id,
            Key = item.Key,
            Title = item.Title,
            Kind = item.Kind,
            SortOrder = item.SortOrder,
            IsSystem = item.IsSystem,
            IsEnabled = item.IsEnabled
        };

    private static GradingScaleBandDto MapBand(GradingScaleBand item) =>
        new()
        {
            Id = item.Id,
            PointsFrom = item.PointsFrom,
            PointsTo = item.PointsTo,
            GradeValue = item.GradeValue,
            ShortLabel = item.ShortLabel,
            EctsEquivalent = item.EctsEquivalent,
            NluEquivalent = item.NluEquivalent,
            SortOrder = item.SortOrder
        };

    private static SyllabusDefaultRuleDto MapRule(SyllabusDefaultRule item) =>
        new()
        {
            Id = item.Id,
            Text = item.Text,
            SortOrder = item.SortOrder
        };

    private static string ValidateTitle(string title)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            throw new InvalidOperationException("Tytuł sekcji sylabusa jest wymagany.");
        }

        return title.Trim();
    }

    private static string ValidateRule(string text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            throw new InvalidOperationException("Treść reguły zaliczenia jest wymagana.");
        }

        return text.Trim();
    }

    private static void ValidateBand(CreateGradingScaleBandRequest request)
    {
        if (request.PointsTo < request.PointsFrom)
        {
            throw new InvalidOperationException("Górny próg punktów nie może być mniejszy od dolnego.");
        }

        if (string.IsNullOrWhiteSpace(request.ShortLabel))
        {
            throw new InvalidOperationException("Etykieta oceny jest wymagana.");
        }
    }

    private static string BuildCustomKey(string title)
    {
        var slug = new string(title
            .ToLowerInvariant()
            .Select(character => char.IsLetterOrDigit(character) ? character : '_')
            .ToArray())
            .Trim('_');

        if (string.IsNullOrWhiteSpace(slug))
        {
            slug = "section";
        }

        return $"{slug}_{Guid.NewGuid().ToString("N")[..8]}";
    }
}
