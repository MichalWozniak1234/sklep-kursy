using Sklep.Models.DTO.Syllabus;
using Sklep.Models.Requests.Syllabus;

namespace Sklep.Interfaces.Repositories;

public interface ISyllabusTemplateRepository
{
    Task<IList<SyllabusSectionDefinitionDto>> GetSectionDefinitionsAsync();
    Task<SyllabusSectionDefinitionDto?> GetSectionDefinitionAsync(int id);
    Task<SyllabusSectionDefinitionDto> CreateSectionDefinitionAsync(CreateSyllabusSectionDefinitionRequest request);
    Task<SyllabusSectionDefinitionDto?> UpdateSectionDefinitionAsync(UpdateSyllabusSectionDefinitionRequest request);
    Task DeleteSectionDefinitionAsync(int id);

    Task<IList<GradingScaleBandDto>> GetGradingScaleAsync();
    Task<GradingScaleBandDto?> GetGradingScaleBandAsync(int id);
    Task<GradingScaleBandDto> CreateGradingScaleBandAsync(CreateGradingScaleBandRequest request);
    Task<GradingScaleBandDto?> UpdateGradingScaleBandAsync(UpdateGradingScaleBandRequest request);
    Task DeleteGradingScaleBandAsync(int id);

    Task<IList<SyllabusDefaultRuleDto>> GetDefaultRulesAsync();
    Task<SyllabusDefaultRuleDto?> GetDefaultRuleAsync(int id);
    Task<SyllabusDefaultRuleDto> CreateDefaultRuleAsync(CreateSyllabusDefaultRuleRequest request);
    Task<SyllabusDefaultRuleDto?> UpdateDefaultRuleAsync(UpdateSyllabusDefaultRuleRequest request);
    Task DeleteDefaultRuleAsync(int id);
}
