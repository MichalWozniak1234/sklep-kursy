namespace Sklep.Models.DTO.Schedule;

public class ScheduleFilterCourseGroupDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public IList<int> StudentGroupIds { get; set; } = new List<int>();
}

public class ScheduleFilterStudentGroupDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
}

public class ScheduleFilterOptionsDto
{
    public IList<ScheduleFilterCourseGroupDto> CourseGroups { get; set; } = new List<ScheduleFilterCourseGroupDto>();
    public IList<ScheduleFilterStudentGroupDto> StudentGroups { get; set; } = new List<ScheduleFilterStudentGroupDto>();
}
