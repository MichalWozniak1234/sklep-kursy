using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Enrollments
{
    public class UpdateEnrollmentStatusRequest
    {
        [Range(1, int.MaxValue)]
        public int Id { get; set; }

        [Range(0, int.MaxValue)]
        public int Status { get; set; }

        public DateTime? CompletedAt { get; set; }
        public DateTime? ExpiresAt { get; set; }
    }
}
