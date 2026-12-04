namespace Sklep.Models.Requests.Schedule;

public class ScheduleWizardBlockAvailabilityRequest
{
    public int SemesterId { get; set; }
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public int RoomId { get; set; }
    public int LecturerId { get; set; }
    public int? TimeGridId { get; set; }
    public IList<ScheduleWizardPlannedSlotDto> AlreadyPlanned { get; set; } = new List<ScheduleWizardPlannedSlotDto>();
    public IList<ScheduleWizardBlockSlotDto> Slots { get; set; } = new List<ScheduleWizardBlockSlotDto>();
}

public class ScheduleWizardPlannedSlotDto
{
    public string Key { get; set; } = string.Empty;
    public string DateKey { get; set; } = string.Empty;
    public int StartMinutes { get; set; }
    public int EndMinutes { get; set; }
    public int RoomId { get; set; }
    public int LecturerId { get; set; }
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
}

public class ScheduleWizardBlockSlotDto
{
    public string Key { get; set; } = string.Empty;
    public string DateKey { get; set; } = string.Empty;
    public int StartMinutes { get; set; }
    public int EndMinutes { get; set; }
    public int? RoomId { get; set; }
    public int? LecturerId { get; set; }
}
