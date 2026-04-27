using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddLecturerTitlesAndLecturerDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "LecturerTitles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(450)", nullable: false),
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
                    table.PrimaryKey("PK_LecturerTitles", x => x.Id);
                });

            migrationBuilder.AddColumn<string>(
                name: "Biography",
                table: "Lecturers",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Email",
                table: "Lecturers",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "LecturerTitleId",
                table: "Lecturers",
                type: "int",
                nullable: true);

            migrationBuilder.Sql(
                """
                INSERT INTO LecturerTitles (Name, CreateDatetimeAt, IsDeleted)
                SELECT DISTINCT LTRIM(RTRIM(TitlePrefix)), SYSUTCDATETIME(), 0
                FROM Lecturers
                WHERE LTRIM(RTRIM(TitlePrefix)) <> '';
                """);

            migrationBuilder.Sql(
                """
                IF NOT EXISTS (SELECT 1 FROM LecturerTitles WHERE Name = 'Bez tytulu')
                BEGIN
                    INSERT INTO LecturerTitles (Name, CreateDatetimeAt, IsDeleted)
                    VALUES ('Bez tytulu', SYSUTCDATETIME(), 0);
                END
                """);

            migrationBuilder.Sql(
                """
                UPDATE lecturers
                SET LecturerTitleId = lecturerTitles.Id
                FROM Lecturers lecturers
                INNER JOIN LecturerTitles lecturerTitles
                    ON lecturerTitles.Name = LTRIM(RTRIM(lecturers.TitlePrefix))
                WHERE LTRIM(RTRIM(lecturers.TitlePrefix)) <> '';
                """);

            migrationBuilder.Sql(
                """
                UPDATE Lecturers
                SET LecturerTitleId = (
                    SELECT TOP 1 Id
                    FROM LecturerTitles
                    WHERE Name = 'Bez tytulu'
                )
                WHERE LecturerTitleId IS NULL;
                """);

            migrationBuilder.AlterColumn<int>(
                name: "LecturerTitleId",
                table: "Lecturers",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.DropColumn(
                name: "TitlePrefix",
                table: "Lecturers");

            migrationBuilder.CreateIndex(
                name: "IX_Lecturers_LecturerTitleId",
                table: "Lecturers",
                column: "LecturerTitleId");

            migrationBuilder.CreateIndex(
                name: "IX_LecturerTitles_Name",
                table: "LecturerTitles",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_Lecturers_LecturerTitles_LecturerTitleId",
                table: "Lecturers",
                column: "LecturerTitleId",
                principalTable: "LecturerTitles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "TitlePrefix",
                table: "Lecturers",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.Sql(
                """
                UPDATE lecturers
                SET TitlePrefix = ISNULL(lecturerTitles.Name, '')
                FROM Lecturers lecturers
                LEFT JOIN LecturerTitles lecturerTitles
                    ON lecturerTitles.Id = lecturers.LecturerTitleId;
                """);

            migrationBuilder.DropForeignKey(
                name: "FK_Lecturers_LecturerTitles_LecturerTitleId",
                table: "Lecturers");

            migrationBuilder.DropTable(
                name: "LecturerTitles");

            migrationBuilder.DropIndex(
                name: "IX_Lecturers_LecturerTitleId",
                table: "Lecturers");

            migrationBuilder.DropColumn(
                name: "Biography",
                table: "Lecturers");

            migrationBuilder.DropColumn(
                name: "Email",
                table: "Lecturers");

            migrationBuilder.DropColumn(
                name: "LecturerTitleId",
                table: "Lecturers");
        }
    }
}
