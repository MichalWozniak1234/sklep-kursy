namespace Sklep.Models.DTO.Schedule;

public class ScheduleGeneratePreviewResponseDto
{
    public IList<ScheduleGeneratedMeetingDto> Meetings { get; set; } = new List<ScheduleGeneratedMeetingDto>();
    public IList<ScheduleWarningItemDto> Warnings { get; set; } = new List<ScheduleWarningItemDto>();
    public IList<ScheduleConflictItemDto> BlockingConflicts { get; set; } = new List<ScheduleConflictItemDto>();
}
