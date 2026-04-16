namespace Sklep.Models.DTO.Lecturers
{
    public class LecturerDto
    {
        public int Id { get; set; }
        public string TitlePrefix { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
    }
}
