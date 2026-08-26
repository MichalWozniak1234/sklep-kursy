using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Syllabus;
using Sklep.Models.Requests.Syllabus;

namespace Sklep.Services.Services;

public class SyllabusTemplateService : ISyllabusTemplateService
{
    private readonly ISyllabusTemplateRepository _repository;

    public SyllabusTemplateService(ISyllabusTemplateRepository repository)
    {
        _repository = repository;
    }

    public Task<IList<SyllabusSectionDefinitionDto>> GetSectionDefinitionsAsync() =>
        _repository.GetSectionDefinitionsAsync();

    public Task<SyllabusSectionDefinitionDto?> GetSectionDefinitionAsync(int id) =>
        _repository.GetSectionDefinitionAsync(id);

    public Task<SyllabusSectionDefinitionDto> CreateSectionDefinitionAsync(
        CreateSyllabusSectionDefinitionRequest request) =>
        _repository.CreateSectionDefinitionAsync(request);

    public Task<SyllabusSectionDefinitionDto?> UpdateSectionDefinitionAsync(
        UpdateSyllabusSectionDefinitionRequest request) =>
        _repository.UpdateSectionDefinitionAsync(request);

    public Task DeleteSectionDefinitionAsync(int id) =>
        _repository.DeleteSectionDefinitionAsync(id);

    public Task<IList<GradingScaleBandDto>> GetGradingScaleAsync() =>
        _repository.GetGradingScaleAsync();

    public Task<GradingScaleBandDto?> GetGradingScaleBandAsync(int id) =>
        _repository.GetGradingScaleBandAsync(id);

    public Task<GradingScaleBandDto> CreateGradingScaleBandAsync(CreateGradingScaleBandRequest request) =>
        _repository.CreateGradingScaleBandAsync(request);

    public Task<GradingScaleBandDto?> UpdateGradingScaleBandAsync(UpdateGradingScaleBandRequest request) =>
        _repository.UpdateGradingScaleBandAsync(request);

    public Task DeleteGradingScaleBandAsync(int id) =>
        _repository.DeleteGradingScaleBandAsync(id);

    public Task<IList<SyllabusDefaultRuleDto>> GetDefaultRulesAsync() =>
        _repository.GetDefaultRulesAsync();

    public Task<SyllabusDefaultRuleDto?> GetDefaultRuleAsync(int id) =>
        _repository.GetDefaultRuleAsync(id);

    public Task<SyllabusDefaultRuleDto> CreateDefaultRuleAsync(CreateSyllabusDefaultRuleRequest request) =>
        _repository.CreateDefaultRuleAsync(request);

    public Task<SyllabusDefaultRuleDto?> UpdateDefaultRuleAsync(UpdateSyllabusDefaultRuleRequest request) =>
        _repository.UpdateDefaultRuleAsync(request);

    public Task DeleteDefaultRuleAsync(int id) =>
        _repository.DeleteDefaultRuleAsync(id);
}
