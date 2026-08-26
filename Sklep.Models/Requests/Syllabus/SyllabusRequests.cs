using Sklep.Models.Syllabus;

namespace Sklep.Models.Requests.Syllabus;

public class CreateSyllabusSectionDefinitionRequest
{
    public string Title { get; set; } = string.Empty;
    public SyllabusSectionKind Kind { get; set; } = SyllabusSectionKind.CustomRichText;
    public int SortOrder { get; set; }
    public bool IsEnabled { get; set; } = true;
}

public class UpdateSyllabusSectionDefinitionRequest
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsEnabled { get; set; } = true;
}

public class CreateGradingScaleBandRequest
{
    public decimal PointsFrom { get; set; }
    public decimal PointsTo { get; set; }
    public decimal GradeValue { get; set; }
    public string ShortLabel { get; set; } = string.Empty;
    public string EctsEquivalent { get; set; } = string.Empty;
    public string NluEquivalent { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

public class UpdateGradingScaleBandRequest : CreateGradingScaleBandRequest
{
    public int Id { get; set; }
}

public class CreateSyllabusDefaultRuleRequest
{
    public string Text { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

public class UpdateSyllabusDefaultRuleRequest : CreateSyllabusDefaultRuleRequest
{
    public int Id { get; set; }
}

public class SaveCourseSyllabusSectionRequest
{
    public int DefinitionId { get; set; }
    public object? Content { get; set; }
}

public class SaveCourseSyllabusRequest
{
    public string CreditForm { get; set; } = string.Empty;
    public IList<SaveCourseSyllabusSectionRequest> Sections { get; set; } =
        new List<SaveCourseSyllabusSectionRequest>();
}
