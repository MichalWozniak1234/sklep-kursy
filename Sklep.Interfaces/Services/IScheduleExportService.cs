using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Interfaces.Services;

public interface IScheduleExportService
{
    Task<ScheduleExportFileDto?> ExportPdfAsync(ScheduleExportRequest request);

    Task<ScheduleExportFileDto?> ExportICalAsync(ScheduleExportRequest request);
}
