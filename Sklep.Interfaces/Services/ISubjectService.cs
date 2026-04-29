using Sklep.Models.DTO.Subject;
using Sklep.Models.Requests.Subject;

namespace Sklep.Interfaces.Services
{
    public interface ISubjectService
    {
        Task<IList<SubjectDto>> GetAllSubjects();
        Task<SubjectDto?> GetSubject(int id);
        Task CreateSubject(CreateSubjectRequest request);
        Task UpdateSubject(UpdateSubjectRequest request);
        Task DeleteSubject(int id);
    }
}
