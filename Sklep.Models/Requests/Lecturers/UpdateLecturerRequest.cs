namespace Sklep.Models.Requests.Lecturers
{
    public class UpdateLecturerRequest
    {
        public int Id { get; set; }
        public int? LecturerTitleId { get; set; }
        public int? WorkerId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Biography { get; set; } = string.Empty;
    }
}
