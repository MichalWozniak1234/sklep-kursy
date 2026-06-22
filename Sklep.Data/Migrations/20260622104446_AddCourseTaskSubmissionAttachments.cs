using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseTaskSubmissionAttachments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CourseTaskSubmissionAttachments",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseTaskSubmissionId = table.Column<int>(type: "int", nullable: false),
                    AttachmentFileName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    AttachmentUrl = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    UploadedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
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
                    table.PrimaryKey("PK_CourseTaskSubmissionAttachments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseTaskSubmissionAttachments_CourseTaskSubmissions_CourseTaskSubmissionId",
                        column: x => x.CourseTaskSubmissionId,
                        principalTable: "CourseTaskSubmissions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CourseTaskSubmissionAttachments_CourseTaskSubmissionId",
                table: "CourseTaskSubmissionAttachments",
                column: "CourseTaskSubmissionId");

            migrationBuilder.Sql(
                """
                INSERT INTO CourseTaskSubmissionAttachments (
                    CourseTaskSubmissionId,
                    AttachmentFileName,
                    AttachmentUrl,
                    UploadedAt,
                    CreateDatetimeAt,
                    IsDeleted)
                SELECT
                    Id,
                    AttachmentFileName,
                    AttachmentUrl,
                    SubmittedAt,
                    GETUTCDATE(),
                    0
                FROM CourseTaskSubmissions
                WHERE IsDeleted = 0
                  AND AttachmentUrl IS NOT NULL
                  AND LTRIM(RTRIM(AttachmentUrl)) <> '';
                """);

            migrationBuilder.DropColumn(
                name: "AttachmentFileName",
                table: "CourseTaskSubmissions");

            migrationBuilder.DropColumn(
                name: "AttachmentUrl",
                table: "CourseTaskSubmissions");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AttachmentFileName",
                table: "CourseTaskSubmissions",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "AttachmentUrl",
                table: "CourseTaskSubmissions",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.Sql(
                """
                UPDATE submission
                SET
                    submission.AttachmentFileName = attachment.AttachmentFileName,
                    submission.AttachmentUrl = attachment.AttachmentUrl
                FROM CourseTaskSubmissions submission
                INNER JOIN (
                    SELECT
                        CourseTaskSubmissionId,
                        AttachmentFileName,
                        AttachmentUrl,
                        ROW_NUMBER() OVER (
                            PARTITION BY CourseTaskSubmissionId
                            ORDER BY UploadedAt, Id) AS RowNumber
                    FROM CourseTaskSubmissionAttachments
                    WHERE IsDeleted = 0
                ) attachment ON attachment.CourseTaskSubmissionId = submission.Id
                WHERE attachment.RowNumber = 1;
                """);

            migrationBuilder.DropTable(
                name: "CourseTaskSubmissionAttachments");
        }
    }
}
