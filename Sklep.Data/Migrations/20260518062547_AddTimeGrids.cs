using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddTimeGrids : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "TimeGrids",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    WeekType = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    AllowedDays = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    PreferredStartTime = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    PreferredEndTime = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    PreferredCourseDeliveryForms = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: false),
                    AllowedCourseDeliveryForms = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: false),
                    AudienceGroup = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Priority = table.Column<int>(type: "int", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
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
                    table.PrimaryKey("PK_TimeGrids", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TimeGrids_Name",
                table: "TimeGrids",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.InsertData(
                table: "TimeGrids",
                columns: new[]
                {
                    "Id",
                    "Name",
                    "WeekType",
                    "AllowedDays",
                    "PreferredStartTime",
                    "PreferredEndTime",
                    "PreferredCourseDeliveryForms",
                    "AllowedCourseDeliveryForms",
                    "AudienceGroup",
                    "Priority",
                    "IsActive",
                    "CreateDatetimeAt",
                    "IsDeleted"
                },
                values: new object[,]
                {
                    { 1, "Tylko czwartki wykladowe", "wykladowy", "4", "08:00", "20:00", "wyklad, projekt, repetytorium", "wyklad, projekt, repetytorium, cwiczenia, laboratorium, warsztat", "Stacjonarnie", 10, true, new DateTime(2026, 5, 18, 0, 0, 0, DateTimeKind.Utc), false },
                    { 2, "Tylko srody cwiczeniowe", "cwiczeniowy", "3", "08:00", "20:00", "cwiczenia, laboratorium, warsztat", "cwiczenia, laboratorium, warsztat, wyklad, projekt, repetytorium", "Stacjonarnie", 20, true, new DateTime(2026, 5, 18, 0, 0, 0, DateTimeKind.Utc), false },
                    { 3, "Tydzien wykladowy hybrydowy", "wykladowy", "5, 6", "08:00", "21:00", "wyklad, projekt, repetytorium", "wyklad, projekt, repetytorium, cwiczenia, laboratorium, warsztat", "Hybrydowo", 30, true, new DateTime(2026, 5, 18, 0, 0, 0, DateTimeKind.Utc), false },
                    { 4, "Tydzien cwiczeniowy online", "cwiczeniowy", "6, 7", "08:00", "21:00", "cwiczenia, laboratorium, warsztat", "cwiczenia, laboratorium, warsztat, wyklad, projekt, repetytorium", "Online", 40, true, new DateTime(2026, 5, 18, 0, 0, 0, DateTimeKind.Utc), false }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TimeGrids");
        }
    }
}
