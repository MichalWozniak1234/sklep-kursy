namespace Sklep.Models.Requests.Schedule;

public class ScheduleSaveRequest
{
    public int SemesterId { get; set; }
    public bool AllowRoomCapacityOverride { get; set; }
    public IList<int> DeletedMeetingIds { get; set; } = new List<int>();
    public IList<ScheduleMeetingSaveItemDto> Meetings { get; set; } = new List<ScheduleMeetingSaveItemDto>();
}
