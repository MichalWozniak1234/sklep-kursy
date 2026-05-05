using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Subject;
using Sklep.Models.Requests.Subject;

namespace Sklep.Services.Services;

public class SubjectService : ISubjectService
{
    private readonly ISubjectRepository _subjectRepository;

    public SubjectService(ISubjectRepository subjectRepository)
    {
        _subjectRepository = subjectRepository;
    }

    public async Task<IList<SubjectDto>> GetAllSubjects()
    {
        return await _subjectRepository.GetAllAsync();
    }

    public async Task<SubjectDto?> GetSubject(int id)
    {
        return await _subjectRepository.GetByIdAsync(id);
    }

    public async Task<SubjectDto> CreateSubject(CreateSubjectRequest request)
    {
        return await _subjectRepository.CreateAsync(request);
    }

    public async Task<SubjectDto?> UpdateSubject(UpdateSubjectRequest request)
    {
        return await _subjectRepository.UpdateAsync(request);
    }

    public async Task DeleteSubject(int id)
    {
        await _subjectRepository.DeleteAsync(id);
    }
}
