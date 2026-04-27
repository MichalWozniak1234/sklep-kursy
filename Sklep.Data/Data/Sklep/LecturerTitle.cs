using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class LecturerTitle : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ICollection<Lecturer> Lecturers { get; set; } = new List<Lecturer>();
}
