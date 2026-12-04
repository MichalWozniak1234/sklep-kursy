namespace Sklep.Models.DTO.Schedule;

public class ScheduleWizardBlockAvailabilityResponseDto
{
    public IList<ScheduleWizardBlockAvailabilityResultDto> Results { get; set; } =
        new List<ScheduleWizardBlockAvailabilityResultDto>();
}

public class ScheduleWizardBlockAvailabilityResultDto
{
    public string Key { get; set; } = string.Empty;
    public bool Available { get; set; }
    public IList<ScheduleConflictItemDto> BlockingReasons { get; set; } = new List<ScheduleConflictItemDto>();
}
