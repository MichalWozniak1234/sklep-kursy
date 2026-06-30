using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddStudyPlanDictionaries : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Faculties",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    EditedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table => table.PrimaryKey("PK_Faculties", x => x.Id));

            migrationBuilder.CreateTable(
                name: "FieldOfStudies",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    EditedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table => table.PrimaryKey("PK_FieldOfStudies", x => x.Id));

            migrationBuilder.CreateTable(
                name: "Specializations",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    EditedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table => table.PrimaryKey("PK_Specializations", x => x.Id));

            migrationBuilder.CreateTable(
                name: "StudyLanguages",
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
                constraints: table => table.PrimaryKey("PK_StudyLanguages", x => x.Id));

            migrationBuilder.CreateTable(
                name: "Universities",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    EditedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table => table.PrimaryKey("PK_Universities", x => x.Id));

            migrationBuilder.AddColumn<int>(
                name: "DeliveryModeId",
                table: "StudyPlans",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "FacultyId",
                table: "StudyPlans",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "FieldOfStudyId",
                table: "StudyPlans",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "StudyLanguageId",
                table: "StudyPlans",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "UniversityId",
                table: "StudyPlans",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "StudentGroupId",
                table: "StudentStudyPlans",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "SpecializationId",
                table: "StudentGroups",
                type: "int",
                nullable: true);

            migrationBuilder.Sql("""
                INSERT INTO [Universities] ([Name], [CreateDatetimeAt], [IsDeleted])
                SELECT DISTINCT LTRIM(RTRIM([UniversityName])), SYSUTCDATETIME(), 0
                FROM [StudyPlans]
                WHERE LTRIM(RTRIM([UniversityName])) <> '';

                INSERT INTO [FieldOfStudies] ([Name], [CreateDatetimeAt], [IsDeleted])
                SELECT DISTINCT LTRIM(RTRIM([FieldOfStudy])), SYSUTCDATETIME(), 0
                FROM [StudyPlans]
                WHERE LTRIM(RTRIM([FieldOfStudy])) <> '';

                INSERT INTO [StudyLanguages] ([Name], [CreateDatetimeAt], [IsDeleted])
                SELECT DISTINCT LTRIM(RTRIM([Language])), SYSUTCDATETIME(), 0
                FROM [StudyPlans]
                WHERE LTRIM(RTRIM([Language])) <> '';

                INSERT INTO [Faculties] ([Name], [CreateDatetimeAt], [IsDeleted])
                SELECT DISTINCT LTRIM(RTRIM([FacultyName])), SYSUTCDATETIME(), 0
                FROM [StudyPlans]
                WHERE LTRIM(RTRIM([FacultyName])) <> '';

                INSERT INTO [DeliveryModes] ([Name], [CreateDatetimeAt], [IsDeleted])
                SELECT DISTINCT LTRIM(RTRIM(sp.[StudyForm])), SYSUTCDATETIME(), 0
                FROM [StudyPlans] sp
                WHERE LTRIM(RTRIM(sp.[StudyForm])) <> ''
                  AND NOT EXISTS (
                      SELECT 1 FROM [DeliveryModes] dm
                      WHERE dm.[Name] = LTRIM(RTRIM(sp.[StudyForm])) AND dm.[IsDeleted] = 0);

                UPDATE sp SET sp.[UniversityId] = u.[Id]
                FROM [StudyPlans] sp
                INNER JOIN [Universities] u ON u.[Name] = LTRIM(RTRIM(sp.[UniversityName])) AND u.[IsDeleted] = 0;

                UPDATE sp SET sp.[FieldOfStudyId] = f.[Id]
                FROM [StudyPlans] sp
                INNER JOIN [FieldOfStudies] f ON f.[Name] = LTRIM(RTRIM(sp.[FieldOfStudy])) AND f.[IsDeleted] = 0;

                UPDATE sp SET sp.[StudyLanguageId] = l.[Id]
                FROM [StudyPlans] sp
                INNER JOIN [StudyLanguages] l ON l.[Name] = LTRIM(RTRIM(sp.[Language])) AND l.[IsDeleted] = 0;

                UPDATE sp SET sp.[FacultyId] = fa.[Id]
                FROM [StudyPlans] sp
                INNER JOIN [Faculties] fa ON fa.[Name] = LTRIM(RTRIM(sp.[FacultyName])) AND fa.[IsDeleted] = 0;

                UPDATE sp SET sp.[DeliveryModeId] = dm.[Id]
                FROM [StudyPlans] sp
                INNER JOIN [DeliveryModes] dm ON dm.[Name] = LTRIM(RTRIM(sp.[StudyForm])) AND dm.[IsDeleted] = 0;

                INSERT INTO [Specializations] ([Name], [CreateDatetimeAt], [IsDeleted])
                SELECT DISTINCT LTRIM(RTRIM(value)), SYSUTCDATETIME(), 0
                FROM [StudyPlans] sp
                CROSS APPLY STRING_SPLIT(REPLACE(REPLACE(sp.[Specializations], CHAR(13), ''), CHAR(10), ';'), ';')
                WHERE LTRIM(RTRIM(value)) <> ''
                  AND NOT EXISTS (
                      SELECT 1 FROM [Specializations] s
                      WHERE s.[Name] = LTRIM(RTRIM(value)) AND s.[IsDeleted] = 0);

                INSERT INTO [Specializations] ([Name], [CreateDatetimeAt], [IsDeleted])
                SELECT DISTINCT LTRIM(RTRIM(sg.[Specialization])), SYSUTCDATETIME(), 0
                FROM [StudentGroups] sg
                WHERE LTRIM(RTRIM(sg.[Specialization])) <> ''
                  AND NOT EXISTS (
                      SELECT 1 FROM [Specializations] s
                      WHERE s.[Name] = LTRIM(RTRIM(sg.[Specialization])) AND s.[IsDeleted] = 0);

                UPDATE sg SET sg.[SpecializationId] = s.[Id]
                FROM [StudentGroups] sg
                INNER JOIN [Specializations] s ON s.[Name] = LTRIM(RTRIM(sg.[Specialization])) AND s.[IsDeleted] = 0;
                """);

            migrationBuilder.CreateTable(
                name: "StudyPlanSpecializations",
                columns: table => new
                {
                    StudyPlanId = table.Column<int>(type: "int", nullable: false),
                    SpecializationId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StudyPlanSpecializations", x => new { x.StudyPlanId, x.SpecializationId });
                    table.ForeignKey(
                        name: "FK_StudyPlanSpecializations_Specializations_SpecializationId",
                        column: x => x.SpecializationId,
                        principalTable: "Specializations",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_StudyPlanSpecializations_StudyPlans_StudyPlanId",
                        column: x => x.StudyPlanId,
                        principalTable: "StudyPlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.Sql("""
                INSERT INTO [StudyPlanSpecializations] ([StudyPlanId], [SpecializationId])
                SELECT DISTINCT sp.[Id], s.[Id]
                FROM [StudyPlans] sp
                CROSS APPLY STRING_SPLIT(REPLACE(REPLACE(sp.[Specializations], CHAR(13), ''), CHAR(10), ';'), ';') split
                INNER JOIN [Specializations] s ON s.[Name] = LTRIM(RTRIM(split.[value])) AND s.[IsDeleted] = 0
                WHERE LTRIM(RTRIM(split.[value])) <> '';
                """);

            migrationBuilder.DropColumn(name: "FacultyName", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "FieldOfStudy", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "Language", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "Specializations", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "StudyForm", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "UniversityName", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "Specialization", table: "StudentGroups");

            migrationBuilder.CreateIndex(
                name: "IX_StudyPlans_DeliveryModeId",
                table: "StudyPlans",
                column: "DeliveryModeId");

            migrationBuilder.CreateIndex(
                name: "IX_StudyPlans_FacultyId",
                table: "StudyPlans",
                column: "FacultyId");

            migrationBuilder.CreateIndex(
                name: "IX_StudyPlans_FieldOfStudyId",
                table: "StudyPlans",
                column: "FieldOfStudyId");

            migrationBuilder.CreateIndex(
                name: "IX_StudyPlans_StudyLanguageId",
                table: "StudyPlans",
                column: "StudyLanguageId");

            migrationBuilder.CreateIndex(
                name: "IX_StudyPlans_UniversityId",
                table: "StudyPlans",
                column: "UniversityId");

            migrationBuilder.CreateIndex(
                name: "IX_StudentStudyPlans_StudentGroupId",
                table: "StudentStudyPlans",
                column: "StudentGroupId");

            migrationBuilder.CreateIndex(
                name: "IX_StudentGroups_SpecializationId",
                table: "StudentGroups",
                column: "SpecializationId");

            migrationBuilder.CreateIndex(
                name: "IX_Faculties_Name",
                table: "Faculties",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_FieldOfStudies_Name",
                table: "FieldOfStudies",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_Specializations_Name",
                table: "Specializations",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_StudyLanguages_Name",
                table: "StudyLanguages",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_StudyPlanSpecializations_SpecializationId",
                table: "StudyPlanSpecializations",
                column: "SpecializationId");

            migrationBuilder.CreateIndex(
                name: "IX_Universities_Name",
                table: "Universities",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_StudentGroups_Specializations_SpecializationId",
                table: "StudentGroups",
                column: "SpecializationId",
                principalTable: "Specializations",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_StudentStudyPlans_StudentGroups_StudentGroupId",
                table: "StudentStudyPlans",
                column: "StudentGroupId",
                principalTable: "StudentGroups",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_StudyPlans_DeliveryModes_DeliveryModeId",
                table: "StudyPlans",
                column: "DeliveryModeId",
                principalTable: "DeliveryModes",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_StudyPlans_Faculties_FacultyId",
                table: "StudyPlans",
                column: "FacultyId",
                principalTable: "Faculties",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_StudyPlans_FieldOfStudies_FieldOfStudyId",
                table: "StudyPlans",
                column: "FieldOfStudyId",
                principalTable: "FieldOfStudies",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_StudyPlans_StudyLanguages_StudyLanguageId",
                table: "StudyPlans",
                column: "StudyLanguageId",
                principalTable: "StudyLanguages",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_StudyPlans_Universities_UniversityId",
                table: "StudyPlans",
                column: "UniversityId",
                principalTable: "Universities",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_StudentGroups_Specializations_SpecializationId",
                table: "StudentGroups");

            migrationBuilder.DropForeignKey(
                name: "FK_StudentStudyPlans_StudentGroups_StudentGroupId",
                table: "StudentStudyPlans");

            migrationBuilder.DropForeignKey(
                name: "FK_StudyPlans_DeliveryModes_DeliveryModeId",
                table: "StudyPlans");

            migrationBuilder.DropForeignKey(
                name: "FK_StudyPlans_Faculties_FacultyId",
                table: "StudyPlans");

            migrationBuilder.DropForeignKey(
                name: "FK_StudyPlans_FieldOfStudies_FieldOfStudyId",
                table: "StudyPlans");

            migrationBuilder.DropForeignKey(
                name: "FK_StudyPlans_StudyLanguages_StudyLanguageId",
                table: "StudyPlans");

            migrationBuilder.DropForeignKey(
                name: "FK_StudyPlans_Universities_UniversityId",
                table: "StudyPlans");

            migrationBuilder.DropTable(name: "StudyPlanSpecializations");
            migrationBuilder.DropTable(name: "Faculties");
            migrationBuilder.DropTable(name: "FieldOfStudies");
            migrationBuilder.DropTable(name: "StudyLanguages");
            migrationBuilder.DropTable(name: "Universities");
            migrationBuilder.DropTable(name: "Specializations");

            migrationBuilder.DropIndex(name: "IX_StudyPlans_DeliveryModeId", table: "StudyPlans");
            migrationBuilder.DropIndex(name: "IX_StudyPlans_FacultyId", table: "StudyPlans");
            migrationBuilder.DropIndex(name: "IX_StudyPlans_FieldOfStudyId", table: "StudyPlans");
            migrationBuilder.DropIndex(name: "IX_StudyPlans_StudyLanguageId", table: "StudyPlans");
            migrationBuilder.DropIndex(name: "IX_StudyPlans_UniversityId", table: "StudyPlans");
            migrationBuilder.DropIndex(name: "IX_StudentStudyPlans_StudentGroupId", table: "StudentStudyPlans");
            migrationBuilder.DropIndex(name: "IX_StudentGroups_SpecializationId", table: "StudentGroups");

            migrationBuilder.DropColumn(name: "DeliveryModeId", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "FacultyId", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "FieldOfStudyId", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "StudyLanguageId", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "UniversityId", table: "StudyPlans");
            migrationBuilder.DropColumn(name: "StudentGroupId", table: "StudentStudyPlans");
            migrationBuilder.DropColumn(name: "SpecializationId", table: "StudentGroups");

            migrationBuilder.AddColumn<string>(
                name: "FacultyName",
                table: "StudyPlans",
                type: "nvarchar(256)",
                maxLength: 256,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "FieldOfStudy",
                table: "StudyPlans",
                type: "nvarchar(256)",
                maxLength: 256,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Language",
                table: "StudyPlans",
                type: "nvarchar(64)",
                maxLength: 64,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Specializations",
                table: "StudyPlans",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "StudyForm",
                table: "StudyPlans",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "UniversityName",
                table: "StudyPlans",
                type: "nvarchar(256)",
                maxLength: 256,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Specialization",
                table: "StudentGroups",
                type: "nvarchar(256)",
                maxLength: 256,
                nullable: false,
                defaultValue: "");
        }
    }
}
