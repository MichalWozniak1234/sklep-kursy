using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseFinalGradesAndTaskGradeSync : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CourseTaskId",
                table: "CourseGradeComponents",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "CourseFinalGrades",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    CourseGroupMemberId = table.Column<int>(type: "int", nullable: false),
                    FinalGradeValue = table.Column<decimal>(type: "decimal(3,1)", precision: 3, scale: 1, nullable: false),
                    GradeLabel = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IssuedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IssuedByLecturerId = table.Column<int>(type: "int", nullable: false),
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
                    table.PrimaryKey("PK_CourseFinalGrades", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseFinalGrades_CourseGroupMembers_CourseGroupMemberId",
                        column: x => x.CourseGroupMemberId,
                        principalTable: "CourseGroupMembers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseFinalGrades_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseFinalGrades_Lecturers_IssuedByLecturerId",
                        column: x => x.IssuedByLecturerId,
                        principalTable: "Lecturers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CourseGradeComponents_CourseTaskId",
                table: "CourseGradeComponents",
                column: "CourseTaskId",
                unique: true,
                filter: "[IsDeleted] = 0 AND [CourseTaskId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_CourseFinalGrades_CourseGroupMemberId",
                table: "CourseFinalGrades",
                column: "CourseGroupMemberId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseFinalGrades_CourseId_CourseGroupMemberId",
                table: "CourseFinalGrades",
                columns: new[] { "CourseId", "CourseGroupMemberId" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseFinalGrades_IssuedByLecturerId",
                table: "CourseFinalGrades",
                column: "IssuedByLecturerId");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseGradeComponents_CourseTasks_CourseTaskId",
                table: "CourseGradeComponents",
                column: "CourseTaskId",
                principalTable: "CourseTasks",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CourseGradeComponents_CourseTasks_CourseTaskId",
                table: "CourseGradeComponents");

            migrationBuilder.DropTable(
                name: "CourseFinalGrades");

            migrationBuilder.DropIndex(
                name: "IX_CourseGradeComponents_CourseTaskId",
                table: "CourseGradeComponents");

            migrationBuilder.DropColumn(
                name: "CourseTaskId",
                table: "CourseGradeComponents");
        }
    }
}
