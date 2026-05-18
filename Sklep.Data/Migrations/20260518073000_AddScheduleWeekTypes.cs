using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddScheduleWeekTypes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ScheduleWeekTypes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    EditedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ScheduleWeekTypes", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleWeekTypes_Name",
                table: "ScheduleWeekTypes",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.InsertData(
                table: "ScheduleWeekTypes",
                columns: new[]
                {
                    "Id",
                    "Name",
                    "CreateDatetimeAt",
                    "IsDeleted"
                },
                values: new object[,]
                {
                    { 1, "wykladowy", new DateTime(2026, 5, 18, 0, 0, 0, DateTimeKind.Utc), false },
                    { 2, "cwiczeniowy", new DateTime(2026, 5, 18, 0, 0, 0, DateTimeKind.Utc), false },
                    { 3, "wszystko", new DateTime(2026, 5, 18, 0, 0, 0, DateTimeKind.Utc), false }
                });

            migrationBuilder.Sql("""
                IF OBJECT_ID(N'TimeGrids', N'U') IS NOT NULL
                BEGIN
                    UPDATE [TimeGrids]
                    SET [WeekType] = N'wykladowy'
                    WHERE [WeekType] IN (N'wykladowy A', N'wykladowy B')

                    UPDATE [TimeGrids]
                    SET [WeekType] = N'cwiczeniowy'
                    WHERE [WeekType] IN (N'cwiczeniowy A', N'cwiczeniowy B')

                    UPDATE [TimeGrids]
                    SET [Name] = N'Tydzien wykladowy hybrydowy'
                    WHERE [Name] = N'Tydzien wykladowy A hybrydowy'

                    UPDATE [TimeGrids]
                    SET [Name] = N'Tydzien cwiczeniowy online'
                    WHERE [Name] = N'Tydzien cwiczeniowy A online'
                END
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ScheduleWeekTypes");
        }
    }
}
