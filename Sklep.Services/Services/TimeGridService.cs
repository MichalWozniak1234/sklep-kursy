using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.TimeGrids;
using Sklep.Models.Requests.TimeGrids;

namespace Sklep.Services.Services;

public class TimeGridService : ITimeGridService
{
    private readonly ITimeGridRepository _timeGridRepository;

    public TimeGridService(ITimeGridRepository timeGridRepository)
    {
        _timeGridRepository = timeGridRepository;
    }

    public async Task<IList<TimeGridDto>> GetAllTimeGrids(int? semesterId)
    {
        return await _timeGridRepository.GetAllAsync(semesterId);
    }

    public async Task<TimeGridDto?> GetTimeGrid(int id)
    {
        return await _timeGridRepository.GetByIdAsync(id);
    }

    public async Task<TimeGridDto> CreateTimeGrid(CreateTimeGridRequest request)
    {
        return await _timeGridRepository.CreateAsync(request);
    }

    public async Task<TimeGridDto?> UpdateTimeGrid(UpdateTimeGridRequest request)
    {
        return await _timeGridRepository.UpdateAsync(request);
    }

    public async Task DeleteTimeGrid(int id)
    {
        await _timeGridRepository.DeleteAsync(id);
    }

    public async Task<IList<TimeGridSemesterRangeDto>> GetTimeGridRanges(int timeGridId, int? semesterId)
    {
        return await _timeGridRepository.GetRangesAsync(timeGridId, semesterId);
    }

    public async Task<TimeGridSemesterRangeDto?> GetTimeGridRange(int id)
    {
        return await _timeGridRepository.GetRangeByIdAsync(id);
    }

    public async Task<TimeGridSemesterRangeDto> CreateTimeGridRange(CreateTimeGridSemesterRangeRequest request)
    {
        return await _timeGridRepository.CreateRangeAsync(request);
    }

    public async Task<TimeGridSemesterRangeDto?> UpdateTimeGridRange(UpdateTimeGridSemesterRangeRequest request)
    {
        return await _timeGridRepository.UpdateRangeAsync(request);
    }

    public async Task DeleteTimeGridRange(int id)
    {
        await _timeGridRepository.DeleteRangeAsync(id);
    }

    public async Task<TimeGridCalendarDto?> GetTimeGridCalendar(int timeGridId, int semesterId)
    {
        return await _timeGridRepository.GetCalendarAsync(timeGridId, semesterId);
    }
}
