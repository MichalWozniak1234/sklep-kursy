using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.JobPositions;
using Sklep.Models.Requests.JobPositions;

namespace Sklep.Services.Services;

public class JobPositionService : IJobPositionService
{
    private readonly IJobPositionRepository _jobPositionRepository;

    public JobPositionService(IJobPositionRepository jobPositionRepository)
    {
        _jobPositionRepository = jobPositionRepository;
    }

    public async Task<IList<JobPositionDto>> GetAllJobPositions()
    {
        return await _jobPositionRepository.GetAllAsync();
    }

    public async Task<JobPositionDto?> GetJobPosition(int id)
    {
        return await _jobPositionRepository.GetByIdAsync(id);
    }

    public async Task<JobPositionDto> CreateJobPosition(CreateJobPositionRequest request)
    {
        ValidateName(request.Name);
        return await _jobPositionRepository.CreateAsync(request);
    }

    public async Task<JobPositionDto?> UpdateJobPosition(UpdateJobPositionRequest request)
    {
        ValidateName(request.Name);
        return await _jobPositionRepository.UpdateAsync(request);
    }

    public async Task DeleteJobPosition(int id)
    {
        await _jobPositionRepository.DeleteAsync(id);
    }

    private static void ValidateName(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException("Uzupelnij nazwe funkcji.", nameof(name));
        }
    }
}
