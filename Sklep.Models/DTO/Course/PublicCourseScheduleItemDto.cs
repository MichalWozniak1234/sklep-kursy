namespace Sklep.Models.DTO.Course
{
    public class PublicCourseScheduleItemDto
    {
        public int Id { get; set; }
        public int CourseDeliveryId { get; set; }
        public string FormName { get; set; } = string.Empty;
        public DateTime StartAt { get; set; }
        public DateTime EndAt { get; set; }
        public string RoomName { get; set; } = string.Empty;
        public string LecturerFullName { get; set; } = string.Empty;
        public int Status { get; set; }
        public string StatusLabel { get; set; } = string.Empty;
        public string Topic { get; set; } = string.Empty;
    }
}
