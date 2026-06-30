namespace Sklep.Models.Requests.Rooms;

public class CreateRoomRequest
{
    public string Name { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public bool IsOnline { get; set; }
    public bool IsComputerRoom { get; set; }
    public bool AllowsConcurrentMeetings { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
}
