namespace Sklep.Models.DTO.Lecturers
{
    public class LecturerFormDto
    {
        public int Id { get; set; }
        public int? WorkerId { get; set; }
        public string WorkerFullName { get; set; } = string.Empty;
        public int? LecturerTitleId { get; set; }
        public string LecturerTitleName { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Biography { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
    }
}
