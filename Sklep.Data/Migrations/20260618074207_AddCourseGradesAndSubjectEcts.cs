using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseGradesAndSubjectEcts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Ects",
                table: "Subjects",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "CourseGradeComponents",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    CourseDeliveryId = table.Column<int>(type: "int", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    MaxPoints = table.Column<decimal>(type: "decimal(8,2)", precision: 8, scale: 2, nullable: false),
                    SortOrder = table.Column<int>(type: "int", nullable: false),
                    ComponentType = table.Column<int>(type: "int", nullable: false),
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
                    table.PrimaryKey("PK_CourseGradeComponents", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseGradeComponents_CourseDeliveries_CourseDeliveryId",
                        column: x => x.CourseDeliveryId,
                        principalTable: "CourseDeliveries",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseGradeComponents_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "CourseGradeEntries",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseGradeComponentId = table.Column<int>(type: "int", nullable: false),
                    CourseGroupMemberId = table.Column<int>(type: "int", nullable: false),
                    EarnedPoints = table.Column<decimal>(type: "decimal(8,2)", precision: 8, scale: 2, nullable: false),
                    RecordedByLecturerId = table.Column<int>(type: "int", nullable: false),
                    RecordedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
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
                    table.PrimaryKey("PK_CourseGradeEntries", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseGradeEntries_CourseGradeComponents_CourseGradeComponentId",
                        column: x => x.CourseGradeComponentId,
                        principalTable: "CourseGradeComponents",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseGradeEntries_CourseGroupMembers_CourseGroupMemberId",
                        column: x => x.CourseGroupMemberId,
                        principalTable: "CourseGroupMembers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseGradeEntries_Lecturers_RecordedByLecturerId",
                        column: x => x.RecordedByLecturerId,
                        principalTable: "Lecturers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CourseGradeComponents_CourseDeliveryId",
                table: "CourseGradeComponents",
                column: "CourseDeliveryId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseGradeComponents_CourseId",
                table: "CourseGradeComponents",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseGradeEntries_CourseGradeComponentId_CourseGroupMemberId",
                table: "CourseGradeEntries",
                columns: new[] { "CourseGradeComponentId", "CourseGroupMemberId" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseGradeEntries_CourseGroupMemberId",
                table: "CourseGradeEntries",
                column: "CourseGroupMemberId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseGradeEntries_RecordedByLecturerId",
                table: "CourseGradeEntries",
                column: "RecordedByLecturerId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CourseGradeEntries");

            migrationBuilder.DropTable(
                name: "CourseGradeComponents");

            migrationBuilder.DropColumn(
                name: "Ects",
                table: "Subjects");
        }
    }
}
