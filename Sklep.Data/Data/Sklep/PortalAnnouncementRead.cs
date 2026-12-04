using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class PortalAnnouncementRead : Rekord
{
    public int Id { get; set; }
    public int PortalAnnouncementId { get; set; }
    public PortalAnnouncement? PortalAnnouncement { get; set; }
    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }
    public DateTime ReadAtUtc { get; set; } = DateTime.UtcNow;
}
