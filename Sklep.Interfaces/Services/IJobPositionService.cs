using Sklep.Models.DTO.JobPositions;
using Sklep.Models.Requests.JobPositions;

namespace Sklep.Interfaces.Services;

public interface IJobPositionService
{
    Task<IList<JobPositionDto>> GetAllJobPositions();
    Task<JobPositionDto?> GetJobPosition(int id);
    Task<JobPositionDto> CreateJobPosition(CreateJobPositionRequest request);
    Task<JobPositionDto?> UpdateJobPosition(UpdateJobPositionRequest request);
    Task DeleteJobPosition(int id);
}
