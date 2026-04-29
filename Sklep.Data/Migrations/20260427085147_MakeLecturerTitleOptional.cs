using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class MakeLecturerTitleOptional : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<int>(
                name: "LecturerTitleId",
                table: "Lecturers",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.Sql(
                """
                UPDATE lecturers
                SET LecturerTitleId = NULL
                FROM Lecturers lecturers
                INNER JOIN LecturerTitles lecturerTitles
                    ON lecturerTitles.Id = lecturers.LecturerTitleId
                WHERE lecturerTitles.Name = 'Bez tytulu';
                """);

            migrationBuilder.Sql(
                """
                UPDATE LecturerTitles
                SET IsDeleted = 1,
                    DeleteDatetimeAt = COALESCE(DeleteDatetimeAt, SYSUTCDATETIME())
                WHERE Name = 'Bez tytulu' AND IsDeleted = 0;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                IF NOT EXISTS (SELECT 1 FROM LecturerTitles WHERE Name = 'Bez tytulu')
                BEGIN
                    INSERT INTO LecturerTitles (Name, CreateDatetimeAt, IsDeleted)
                    VALUES ('Bez tytulu', SYSUTCDATETIME(), 0);
                END
                ELSE
                BEGIN
                    UPDATE LecturerTitles
                    SET IsDeleted = 0,
                        DeleteDatetimeAt = NULL
                    WHERE Name = 'Bez tytulu';
                END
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
        }
    }
}
