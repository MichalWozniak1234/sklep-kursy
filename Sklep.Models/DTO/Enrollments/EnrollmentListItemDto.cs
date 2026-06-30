namespace Sklep.Models.DTO.Enrollments
{
    public class EnrollmentListItemDto
    {
        public int Id { get; set; }
        public int BuyerProfileId { get; set; }
        public string BuyerFullName { get; set; } = string.Empty;
        public string BuyerEmail { get; set; } = string.Empty;
        public int SubjectId { get; set; }
        public string SubjectCode { get; set; } = string.Empty;
        public string SubjectTitle { get; set; } = string.Empty;
        public string SemesterName { get; set; } = string.Empty;
        public string OrderNumber { get; set; } = string.Empty;
        public int Status { get; set; }
        public string StatusLabel { get; set; } = string.Empty;
    }
}
