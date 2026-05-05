using Sklep.Models.DTO.Subject;
using Sklep.Models.Requests.Subject;

namespace Sklep.Interfaces.Services
{
    public interface ISubjectService
    {
        Task<IList<SubjectDto>> GetAllSubjects();
        Task<SubjectDto?> GetSubject(int id);
        Task<SubjectDto> CreateSubject(CreateSubjectRequest request);
        Task<SubjectDto?> UpdateSubject(UpdateSubjectRequest request);
        Task DeleteSubject(int id);
    }
}
