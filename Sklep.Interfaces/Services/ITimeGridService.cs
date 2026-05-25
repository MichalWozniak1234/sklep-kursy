using Sklep.Models.DTO.TimeGrids;
using Sklep.Models.Requests.TimeGrids;

namespace Sklep.Interfaces.Services;

public interface ITimeGridService
{
    Task<IList<TimeGridDto>> GetAllTimeGrids(int? semesterId);
    Task<TimeGridDto?> GetTimeGrid(int id);
    Task<TimeGridDto> CreateTimeGrid(CreateTimeGridRequest request);
    Task<TimeGridDto?> UpdateTimeGrid(UpdateTimeGridRequest request);
    Task DeleteTimeGrid(int id);
    Task<IList<TimeGridSemesterRangeDto>> GetTimeGridRanges(int timeGridId, int? semesterId);
    Task<TimeGridSemesterRangeDto?> GetTimeGridRange(int id);
    Task<TimeGridSemesterRangeDto> CreateTimeGridRange(CreateTimeGridSemesterRangeRequest request);
    Task<TimeGridSemesterRangeDto?> UpdateTimeGridRange(UpdateTimeGridSemesterRangeRequest request);
    Task DeleteTimeGridRange(int id);
    Task<TimeGridCalendarDto?> GetTimeGridCalendar(int timeGridId, int semesterId);
}
