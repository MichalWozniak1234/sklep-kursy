namespace Sklep.Models.DTO.Schedule;

public class ScheduleValidationResultDto
{
    public bool CanSave { get; set; }
    public IList<ScheduleConflictItemDto> BlockingConflicts { get; set; } = new List<ScheduleConflictItemDto>();
    public IList<ScheduleWarningItemDto> Warnings { get; set; } = new List<ScheduleWarningItemDto>();
}
