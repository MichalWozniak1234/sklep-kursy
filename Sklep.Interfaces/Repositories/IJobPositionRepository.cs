using Sklep.Models.DTO.JobPositions;
using Sklep.Models.Requests.JobPositions;

namespace Sklep.Interfaces.Repositories;

public interface IJobPositionRepository
{
    Task<IList<JobPositionDto>> GetAllAsync();
    Task<JobPositionDto?> GetByIdAsync(int id);
    Task<JobPositionDto> CreateAsync(CreateJobPositionRequest request);
    Task<JobPositionDto?> UpdateAsync(UpdateJobPositionRequest request);
    Task DeleteAsync(int id);
}
