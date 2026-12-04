using System.Text.Json;

namespace Sklep.Models.Syllabus;

public static class SyllabusJson
{
    public static readonly JsonSerializerOptions Options = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true,
        WriteIndented = false
    };

    public static string Serialize<T>(T value) => JsonSerializer.Serialize(value, Options);

    public static T? Deserialize<T>(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return default;
        }

        try
        {
            return JsonSerializer.Deserialize<T>(json, Options);
        }
        catch (JsonException)
        {
            return default;
        }
    }
}

public class SyllabusRichTextContent
{
    public string Html { get; set; } = string.Empty;
}

public class SyllabusLiteratureContent
{
    public IList<string> Items { get; set; } = new List<string>();
}

public class SyllabusEctsRow
{
    public string Activity { get; set; } = string.Empty;
    public decimal Hours { get; set; }
}

public class SyllabusEctsContent
{
    public string ModuleLabel { get; set; } = string.Empty;
    public IList<SyllabusEctsRow> Rows { get; set; } = new List<SyllabusEctsRow>();
    public string Notes { get; set; } = string.Empty;
}

public class SyllabusOutcomeItem
{
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class SyllabusOutcomesContent
{
    public IList<SyllabusOutcomeItem> Items { get; set; } = new List<SyllabusOutcomeItem>();
}

public class SyllabusProgramContentRow
{
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public IList<string> Contents { get; set; } = new List<string>();
}

public class SyllabusProgramContent
{
    public IList<SyllabusProgramContentRow> Rows { get; set; } = new List<SyllabusProgramContentRow>();
    public IList<string> Topics { get; set; } = new List<string>();
}

public class SyllabusMethodDefinition
{
    public string Name { get; set; } = string.Empty;
    public string Html { get; set; } = string.Empty;
}

public class SyllabusTeachingMethodsRow
{
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public IList<string> Methods { get; set; } = new List<string>();
}

public class SyllabusTeachingMethodsContent
{
    public IList<SyllabusTeachingMethodsRow> Rows { get; set; } = new List<SyllabusTeachingMethodsRow>();
    public IList<SyllabusMethodDefinition> Definitions { get; set; } = new List<SyllabusMethodDefinition>();
}

public class SyllabusToolItem
{
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class SyllabusTeachingToolsContent
{
    public IList<SyllabusToolItem> Items { get; set; } = new List<SyllabusToolItem>();
}

public class SyllabusOutcomeAssessment
{
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public IList<string> Methods { get; set; } = new List<string>();
}

public class SyllabusPointRow
{
    public string ClassesType { get; set; } = string.Empty;
    public string Technique { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Points { get; set; }
}

public class SyllabusAssessmentContent
{
    public string CreditForm { get; set; } = string.Empty;
    public IList<SyllabusOutcomeAssessment> OutcomeAssessments { get; set; } = new List<SyllabusOutcomeAssessment>();
    public IList<SyllabusPointRow> PointRows { get; set; } = new List<SyllabusPointRow>();
    public IList<string> Rules { get; set; } = new List<string>();
}

public static class SyllabusContentRules
{
    public static bool HasMeaningfulContent(SyllabusSectionKind kind, string? json)
    {
        if (string.IsNullOrWhiteSpace(json) || json.Trim() is "{}" or "null" or "[]")
        {
            return false;
        }

        return kind switch
        {
            SyllabusSectionKind.EctsBreakdown => HasEcts(json),
            SyllabusSectionKind.RichText or SyllabusSectionKind.CustomRichText => HasRichText(json),
            SyllabusSectionKind.LiteratureList => HasLiterature(json),
            SyllabusSectionKind.LearningOutcomes => HasOutcomes(json),
            SyllabusSectionKind.ProgramContent => HasProgram(json),
            SyllabusSectionKind.TeachingMethods => HasMethods(json),
            SyllabusSectionKind.TeachingTools => HasTools(json),
            SyllabusSectionKind.Assessment => HasAssessment(json),
            _ => json.Trim().Length > 2
        };
    }

    private static bool HasEcts(string json)
    {
        var content = SyllabusJson.Deserialize<SyllabusEctsContent>(json);
        return content is not null &&
               (content.Rows.Any(row => row.Hours != 0 || !string.IsNullOrWhiteSpace(row.Activity)) ||
                !string.IsNullOrWhiteSpace(content.Notes) ||
                !string.IsNullOrWhiteSpace(content.ModuleLabel));
    }

    private static bool HasRichText(string json)
    {
        var content = SyllabusJson.Deserialize<SyllabusRichTextContent>(json);
        if (content is null)
        {
            return false;
        }

        var stripped = content.Html
            .Replace("<p>", "", StringComparison.OrdinalIgnoreCase)
            .Replace("</p>", "", StringComparison.OrdinalIgnoreCase)
            .Replace("<br>", "", StringComparison.OrdinalIgnoreCase)
            .Replace("<br/>", "", StringComparison.OrdinalIgnoreCase)
            .Replace("<br />", "", StringComparison.OrdinalIgnoreCase)
            .Replace("&nbsp;", "", StringComparison.OrdinalIgnoreCase)
            .Trim();

        return stripped.Length > 0;
    }

    private static bool HasLiterature(string json)
    {
        var content = SyllabusJson.Deserialize<SyllabusLiteratureContent>(json);
        return content?.Items.Any(item => !string.IsNullOrWhiteSpace(item)) == true;
    }

    private static bool HasOutcomes(string json)
    {
        var content = SyllabusJson.Deserialize<SyllabusOutcomesContent>(json);
        return content?.Items.Any(item =>
            !string.IsNullOrWhiteSpace(item.Code) || !string.IsNullOrWhiteSpace(item.Description)) == true;
    }

    private static bool HasProgram(string json)
    {
        var content = SyllabusJson.Deserialize<SyllabusProgramContent>(json);
        return content is not null &&
               (content.Rows.Any(row =>
                    !string.IsNullOrWhiteSpace(row.Code) ||
                    !string.IsNullOrWhiteSpace(row.Description) ||
                    row.Contents.Any(item => !string.IsNullOrWhiteSpace(item))) ||
                content.Topics.Any(item => !string.IsNullOrWhiteSpace(item)));
    }

    private static bool HasMethods(string json)
    {
        var content = SyllabusJson.Deserialize<SyllabusTeachingMethodsContent>(json);
        return content is not null &&
               (content.Rows.Any(row =>
                    !string.IsNullOrWhiteSpace(row.Code) ||
                    row.Methods.Any(item => !string.IsNullOrWhiteSpace(item))) ||
                content.Definitions.Any(item => !string.IsNullOrWhiteSpace(item.Name)));
    }

    private static bool HasTools(string json)
    {
        var content = SyllabusJson.Deserialize<SyllabusTeachingToolsContent>(json);
        return content?.Items.Any(item => !string.IsNullOrWhiteSpace(item.Name)) == true;
    }

    private static bool HasAssessment(string json)
    {
        var content = SyllabusJson.Deserialize<SyllabusAssessmentContent>(json);
        return content is not null &&
               (!string.IsNullOrWhiteSpace(content.CreditForm) ||
                content.OutcomeAssessments.Any(item => !string.IsNullOrWhiteSpace(item.Code)) ||
                content.PointRows.Any(row => row.Points != 0 || !string.IsNullOrWhiteSpace(row.Description)) ||
                content.Rules.Any(item => !string.IsNullOrWhiteSpace(item)));
    }
}
