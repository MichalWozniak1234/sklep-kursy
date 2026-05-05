using System;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260504064000_AddCourseDeliveryLecturers")]
    public partial class AddCourseDeliveryLecturers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CourseDeliveryLecturers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseDeliveryId = table.Column<int>(type: "int", nullable: false),
                    LecturerId = table.Column<int>(type: "int", nullable: false),
                    SortOrder = table.Column<int>(type: "int", nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    EditedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CourseDeliveryLecturers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseDeliveryLecturers_CourseDeliveries_CourseDeliveryId",
                        column: x => x.CourseDeliveryId,
                        principalTable: "CourseDeliveries",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseDeliveryLecturers_Lecturers_LecturerId",
                        column: x => x.LecturerId,
                        principalTable: "Lecturers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.Sql("""
                INSERT INTO CourseDeliveryLecturers
                    (CourseDeliveryId, LecturerId, SortOrder, IsDeleted, CreateDatetimeAt, CreatedByUserId)
                SELECT
                    Id,
                    LecturerId,
                    1,
                    IsDeleted,
                    CreateDatetimeAt,
                    CreatedByUserId
                FROM CourseDeliveries
                WHERE LecturerId IS NOT NULL
                """);

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveryLecturers_CourseDeliveryId_LecturerId",
                table: "CourseDeliveryLecturers",
                columns: new[] { "CourseDeliveryId", "LecturerId" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveryLecturers_LecturerId",
                table: "CourseDeliveryLecturers",
                column: "LecturerId");

            migrationBuilder.DropForeignKey(
                name: "FK_CourseDeliveries_Lecturers_LecturerId",
                table: "CourseDeliveries");

            migrationBuilder.DropIndex(
                name: "IX_CourseDeliveries_LecturerId",
                table: "CourseDeliveries");

            migrationBuilder.DropColumn(
                name: "LecturerId",
                table: "CourseDeliveries");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "LecturerId",
                table: "CourseDeliveries",
                type: "int",
                nullable: true);

            migrationBuilder.Sql("""
                UPDATE cd
                SET cd.LecturerId = cdl.LecturerId
                FROM CourseDeliveries cd
                OUTER APPLY (
                    SELECT TOP 1 LecturerId
                    FROM CourseDeliveryLecturers
                    WHERE CourseDeliveryId = cd.Id AND IsDeleted = 0
                    ORDER BY SortOrder, Id
                ) cdl
                """);

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveries_LecturerId",
                table: "CourseDeliveries",
                column: "LecturerId");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseDeliveries_Lecturers_LecturerId",
                table: "CourseDeliveries",
                column: "LecturerId",
                principalTable: "Lecturers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.DropTable(
                name: "CourseDeliveryLecturers");
        }
    }
}
