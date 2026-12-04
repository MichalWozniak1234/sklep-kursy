namespace Sklep.Models.DTO.Schedule;

public class ScheduleRoomOccupancyDto
{
    public int MeetingId { get; set; }

    public int RoomId { get; set; }

    public DateTime StartAt { get; set; }

    public DateTime EndAt { get; set; }

    public int Status { get; set; }
}
