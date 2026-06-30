using Sklep.Models.DTO.TimeGrids;
using Sklep.Models.Requests.TimeGrids;

namespace Sklep.Interfaces.Repositories;

public interface ITimeGridRepository
{
    Task<IList<TimeGridDto>> GetAllAsync(int? semesterId);
    Task<TimeGridDto?> GetByIdAsync(int id);
    Task<TimeGridDto> CreateAsync(CreateTimeGridRequest request);
    Task<TimeGridDto?> UpdateAsync(UpdateTimeGridRequest request);
    Task DeleteAsync(int id);
    Task<IList<TimeGridSemesterRangeDto>> GetRangesAsync(int timeGridId, int? semesterId);
    Task<TimeGridSemesterRangeDto?> GetRangeByIdAsync(int id);
    Task<TimeGridSemesterRangeDto> CreateRangeAsync(CreateTimeGridSemesterRangeRequest request);
    Task<TimeGridSemesterRangeDto?> UpdateRangeAsync(UpdateTimeGridSemesterRangeRequest request);
    Task DeleteRangeAsync(int id);
    Task<TimeGridCalendarDto?> GetCalendarAsync(int timeGridId, int semesterId);
}
