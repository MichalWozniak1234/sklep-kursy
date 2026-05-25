namespace Sklep.Models.DTO.Schedule;

public class ScheduleExportFileDto
{
    public byte[] Content { get; set; } = [];
    public string ContentType { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
}
