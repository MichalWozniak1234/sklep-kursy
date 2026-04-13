namespace Sklep.Models.Requests.Lecturers
{
    public class UpdateLecturerRequest
    {
        public int Id { get; set; }

        public string FirstName { get; set; } = string.Empty;

        public string LastName { get; set; } = string.Empty;
    }
}
