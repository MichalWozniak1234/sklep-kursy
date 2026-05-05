using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddHourlyRateToCourseDeliveryForms : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "HourlyRate",
                table: "CourseDeliveryForms",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.Sql("""
                UPDATE CourseDeliveryForms SET HourlyRate = 120 WHERE Name = N'Wyklad';
                UPDATE CourseDeliveryForms SET HourlyRate = 100 WHERE Name = N'Cwiczenia';
                UPDATE CourseDeliveryForms SET HourlyRate = 130 WHERE Name = N'Laboratorium';
                UPDATE CourseDeliveryForms SET HourlyRate = 110 WHERE Name = N'Projekt';
                UPDATE CourseDeliveryForms SET HourlyRate = 90 WHERE Name = N'Repetytorium';
                UPDATE CourseDeliveryForms SET HourlyRate = 140 WHERE Name = N'Warsztat';
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "HourlyRate",
                table: "CourseDeliveryForms");
        }
    }
}
