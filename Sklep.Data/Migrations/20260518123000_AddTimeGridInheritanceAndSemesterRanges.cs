using System;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260518123000_AddTimeGridInheritanceAndSemesterRanges")]
    public partial class AddTimeGridInheritanceAndSemesterRanges : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "TimeGrids",
                type: "nvarchar(1024)",
                maxLength: 1024,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ParentTimeGridId",
                table: "TimeGrids",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ScopeType",
                table: "TimeGrids",
                type: "nvarchar(64)",
                maxLength: 64,
                nullable: false,
                defaultValue: "Base");

            migrationBuilder.CreateTable(
                name: "TimeGridSemesterRanges",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    TimeGridId = table.Column<int>(type: "int", nullable: false),
                    SemesterId = table.Column<int>(type: "int", nullable: false),
                    StartDate = table.Column<DateOnly>(type: "date", nullable: false),
                    EndDate = table.Column<DateOnly>(type: "date", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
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
                    table.PrimaryKey("PK_TimeGridSemesterRanges", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TimeGridSemesterRanges_Semesters_SemesterId",
                        column: x => x.SemesterId,
                        principalTable: "Semesters",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_TimeGridSemesterRanges_TimeGrids_TimeGridId",
                        column: x => x.TimeGridId,
                        principalTable: "TimeGrids",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TimeGrids_ParentTimeGridId",
                table: "TimeGrids",
                column: "ParentTimeGridId");

            migrationBuilder.CreateIndex(
                name: "IX_TimeGridSemesterRanges_SemesterId_StartDate_EndDate",
                table: "TimeGridSemesterRanges",
                columns: new[] { "SemesterId", "StartDate", "EndDate" });

            migrationBuilder.CreateIndex(
                name: "IX_TimeGridSemesterRanges_TimeGridId_SemesterId",
                table: "TimeGridSemesterRanges",
                columns: new[] { "TimeGridId", "SemesterId" });

            migrationBuilder.AddForeignKey(
                name: "FK_TimeGrids_TimeGrids_ParentTimeGridId",
                table: "TimeGrids",
                column: "ParentTimeGridId",
                principalTable: "TimeGrids",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TimeGrids_TimeGrids_ParentTimeGridId",
                table: "TimeGrids");

            migrationBuilder.DropTable(
                name: "TimeGridSemesterRanges");

            migrationBuilder.DropIndex(
                name: "IX_TimeGrids_ParentTimeGridId",
                table: "TimeGrids");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "TimeGrids");

            migrationBuilder.DropColumn(
                name: "ParentTimeGridId",
                table: "TimeGrids");

            migrationBuilder.DropColumn(
                name: "ScopeType",
                table: "TimeGrids");
        }
    }
}
