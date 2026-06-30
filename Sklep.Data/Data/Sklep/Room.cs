using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class Room : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public bool IsOnline { get; set; }
    public bool IsComputerRoom { get; set; }
    public bool AllowsConcurrentMeetings { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
    public ICollection<CourseMeeting> Meetings { get; set; } = new List<CourseMeeting>();
}
