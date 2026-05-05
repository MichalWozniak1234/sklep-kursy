using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260504060000_BackfillCourseDeliveryFormHourlyRates")]
    public partial class BackfillCourseDeliveryFormHourlyRates : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                UPDATE CourseDeliveryForms SET HourlyRate = 120 WHERE Name = N'Wyklad' AND HourlyRate = 0;
                UPDATE CourseDeliveryForms SET HourlyRate = 100 WHERE Name = N'Cwiczenia' AND HourlyRate = 0;
                UPDATE CourseDeliveryForms SET HourlyRate = 130 WHERE Name = N'Laboratorium' AND HourlyRate = 0;
                UPDATE CourseDeliveryForms SET HourlyRate = 110 WHERE Name = N'Projekt' AND HourlyRate = 0;
                UPDATE CourseDeliveryForms SET HourlyRate = 90 WHERE Name = N'Repetytorium' AND HourlyRate = 0;
                UPDATE CourseDeliveryForms SET HourlyRate = 140 WHERE Name = N'Warsztat' AND HourlyRate = 0;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
        }
    }
}
