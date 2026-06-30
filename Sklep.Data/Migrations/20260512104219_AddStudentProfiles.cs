using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddStudentProfiles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_StudentGroupMembers_StudentGroupId_UserId",
                table: "StudentGroupMembers");

            migrationBuilder.DropIndex(
                name: "IX_CourseGroupMembers_CourseGroupId_UserId",
                table: "CourseGroupMembers");

            migrationBuilder.AddColumn<int>(
                name: "StudentProfileId",
                table: "StudentGroupMembers",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "StudentProfileId",
                table: "CourseGroupMembers",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "StudentProfiles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    StudentNumber = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    FirstName = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    MiddleName = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    LastName = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Pesel = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BirthDate = table.Column<DateOnly>(type: "date", nullable: true),
                    ContactPhoneNumber = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ContactEmail = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StudyMode = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    CurrentSemesterNumber = table.Column<int>(type: "int", nullable: false),
                    Ects = table.Column<int>(type: "int", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(max)", nullable: false),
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
                    table.PrimaryKey("PK_StudentProfiles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_StudentProfiles_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.Sql(
                """
                IF NOT EXISTS (SELECT 1 FROM [AspNetRoles] WHERE [NormalizedName] = N'STUDENT' AND [IsDeleted] = 0)
                BEGIN
                    INSERT INTO [AspNetRoles]
                        ([Id], [Name], [NormalizedName], [ConcurrencyStamp], [CreateDatetimeAt], [CreatedByUserId], [EditDatetimeAt], [EditedByUserId], [DeleteDatetimeAt], [DeletedByUserId], [IsDeleted])
                    VALUES
                        (CONVERT(nvarchar(450), NEWID()), N'Student', N'STUDENT', CONVERT(nvarchar(36), NEWID()), SYSUTCDATETIME(), NULL, NULL, NULL, NULL, NULL, 0);
                END

                ;WITH StudentUsers AS
                (
                    SELECT DISTINCT [UserId]
                    FROM [StudentGroupMembers]
                    WHERE [IsDeleted] = 0 AND [UserId] IS NOT NULL AND [UserId] <> N''
                      AND NOT EXISTS
                      (
                          SELECT 1
                          FROM [AspNetUserRoles] ur
                          INNER JOIN [AspNetRoles] r ON r.[Id] = ur.[RoleId]
                          WHERE ur.[UserId] = [StudentGroupMembers].[UserId]
                            AND r.[NormalizedName] IN (N'ADMIN', N'EMPLOYEE', N'CUSTOMER')
                            AND r.[IsDeleted] = 0
                      )
                ),
                NumberedStudents AS
                (
                    SELECT
                        su.[UserId],
                        ROW_NUMBER() OVER (ORDER BY su.[UserId]) AS RowNumber
                    FROM StudentUsers su
                    WHERE NOT EXISTS
                    (
                        SELECT 1
                        FROM [StudentProfiles] sp
                        WHERE sp.[UserId] = su.[UserId] AND sp.[IsDeleted] = 0
                    )
                )
                INSERT INTO [StudentProfiles]
                    ([UserId], [StudentNumber], [FirstName], [MiddleName], [LastName], [Pesel], [BirthDate], [ContactPhoneNumber], [ContactEmail], [StudyMode], [Status], [CurrentSemesterNumber], [Ects], [Notes], [CreateDatetimeAt], [CreatedByUserId], [EditDatetimeAt], [EditedByUserId], [DeleteDatetimeAt], [DeletedByUserId], [IsDeleted])
                SELECT
                    ns.[UserId],
                    N'LEGACY-' + RIGHT(N'000000' + CONVERT(nvarchar(6), ns.RowNumber), 6),
                    COALESCE(NULLIF(bp.[FirstName], N''), u.[UserName], N'Student'),
                    COALESCE(bp.[MiddleName], N''),
                    COALESCE(NULLIF(bp.[LastName], N''), N'Bez nazwiska'),
                    COALESCE(bp.[Pesel], N''),
                    bp.[BirthDate],
                    COALESCE(bp.[ContactPhoneNumber], N''),
                    COALESCE(NULLIF(bp.[ContactEmail], N''), u.[Email], N''),
                    1,
                    1,
                    1,
                    0,
                    N'Profil utworzony automatycznie z istniejacego czlonkostwa w grupie studentow.',
                    SYSUTCDATETIME(),
                    NULL,
                    NULL,
                    NULL,
                    NULL,
                    NULL,
                    0
                FROM NumberedStudents ns
                INNER JOIN [AspNetUsers] u ON u.[Id] = ns.[UserId]
                LEFT JOIN [BuyerProfiles] bp ON bp.[UserId] = ns.[UserId] AND bp.[IsDeleted] = 0;

                UPDATE sgm
                SET [StudentProfileId] = sp.[Id]
                FROM [StudentGroupMembers] sgm
                INNER JOIN [StudentProfiles] sp ON sp.[UserId] = sgm.[UserId] AND sp.[IsDeleted] = 0
                WHERE sgm.[StudentProfileId] IS NULL;

                UPDATE cgm
                SET [StudentProfileId] = sp.[Id]
                FROM [CourseGroupMembers] cgm
                INNER JOIN [StudentProfiles] sp ON sp.[UserId] = cgm.[UserId] AND sp.[IsDeleted] = 0
                WHERE cgm.[StudentProfileId] IS NULL AND cgm.[ImportedFromStudentGroup] = 1;

                INSERT INTO [AspNetUserRoles] ([UserId], [RoleId])
                SELECT sp.[UserId], r.[Id]
                FROM [StudentProfiles] sp
                INNER JOIN [AspNetRoles] r ON r.[NormalizedName] = N'STUDENT' AND r.[IsDeleted] = 0
                WHERE sp.[IsDeleted] = 0
                  AND NOT EXISTS
                  (
                      SELECT 1
                      FROM [AspNetUserRoles] forbiddenUr
                      INNER JOIN [AspNetRoles] forbiddenRole ON forbiddenRole.[Id] = forbiddenUr.[RoleId]
                      WHERE forbiddenUr.[UserId] = sp.[UserId]
                        AND forbiddenRole.[NormalizedName] IN (N'ADMIN', N'EMPLOYEE', N'CUSTOMER')
                        AND forbiddenRole.[IsDeleted] = 0
                  )
                  AND NOT EXISTS
                  (
                      SELECT 1
                      FROM [AspNetUserRoles] ur
                      WHERE ur.[UserId] = sp.[UserId] AND ur.[RoleId] = r.[Id]
                  );
                """);

            migrationBuilder.CreateIndex(
                name: "IX_StudentGroupMembers_StudentGroupId_StudentProfileId",
                table: "StudentGroupMembers",
                columns: new[] { "StudentGroupId", "StudentProfileId" },
                unique: true,
                filter: "[StudentProfileId] IS NOT NULL AND [IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_StudentGroupMembers_StudentProfileId",
                table: "StudentGroupMembers",
                column: "StudentProfileId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseGroupMembers_CourseGroupId_StudentProfileId",
                table: "CourseGroupMembers",
                columns: new[] { "CourseGroupId", "StudentProfileId" },
                unique: true,
                filter: "[StudentProfileId] IS NOT NULL AND [IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseGroupMembers_CourseGroupId_UserId",
                table: "CourseGroupMembers",
                columns: new[] { "CourseGroupId", "UserId" },
                unique: true,
                filter: "[UserId] IS NOT NULL AND [UserId] <> '' AND [StudentProfileId] IS NULL AND [IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseGroupMembers_StudentProfileId",
                table: "CourseGroupMembers",
                column: "StudentProfileId");

            migrationBuilder.CreateIndex(
                name: "IX_StudentProfiles_LastName_FirstName",
                table: "StudentProfiles",
                columns: new[] { "LastName", "FirstName" });

            migrationBuilder.CreateIndex(
                name: "IX_StudentProfiles_StudentNumber",
                table: "StudentProfiles",
                column: "StudentNumber",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_StudentProfiles_UserId",
                table: "StudentProfiles",
                column: "UserId",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseGroupMembers_StudentProfiles_StudentProfileId",
                table: "CourseGroupMembers",
                column: "StudentProfileId",
                principalTable: "StudentProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StudentGroupMembers_StudentProfiles_StudentProfileId",
                table: "StudentGroupMembers",
                column: "StudentProfileId",
                principalTable: "StudentProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CourseGroupMembers_StudentProfiles_StudentProfileId",
                table: "CourseGroupMembers");

            migrationBuilder.DropForeignKey(
                name: "FK_StudentGroupMembers_StudentProfiles_StudentProfileId",
                table: "StudentGroupMembers");

            migrationBuilder.DropTable(
                name: "StudentProfiles");

            migrationBuilder.DropIndex(
                name: "IX_StudentGroupMembers_StudentGroupId_StudentProfileId",
                table: "StudentGroupMembers");

            migrationBuilder.DropIndex(
                name: "IX_StudentGroupMembers_StudentProfileId",
                table: "StudentGroupMembers");

            migrationBuilder.DropIndex(
                name: "IX_CourseGroupMembers_CourseGroupId_StudentProfileId",
                table: "CourseGroupMembers");

            migrationBuilder.DropIndex(
                name: "IX_CourseGroupMembers_CourseGroupId_UserId",
                table: "CourseGroupMembers");

            migrationBuilder.DropIndex(
                name: "IX_CourseGroupMembers_StudentProfileId",
                table: "CourseGroupMembers");

            migrationBuilder.DropColumn(
                name: "StudentProfileId",
                table: "StudentGroupMembers");

            migrationBuilder.DropColumn(
                name: "StudentProfileId",
                table: "CourseGroupMembers");

            migrationBuilder.CreateIndex(
                name: "IX_StudentGroupMembers_StudentGroupId_UserId",
                table: "StudentGroupMembers",
                columns: new[] { "StudentGroupId", "UserId" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseGroupMembers_CourseGroupId_UserId",
                table: "CourseGroupMembers",
                columns: new[] { "CourseGroupId", "UserId" },
                unique: true,
                filter: "[IsDeleted] = 0");
        }
    }
}
