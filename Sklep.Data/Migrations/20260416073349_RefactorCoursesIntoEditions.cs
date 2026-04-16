using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class RefactorCoursesIntoEditions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Enrollments_Courses_CourseId",
                table: "Enrollments");

            migrationBuilder.DropForeignKey(
                name: "FK_OrderItems_Courses_CourseId",
                table: "OrderItems");

            migrationBuilder.DropForeignKey(
                name: "FK_Courses_Lecturers_LecturerId",
                table: "Courses");

            migrationBuilder.AddColumn<string>(
                name: "DeliveryModeSnapshot",
                table: "OrderItems",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "EndDateSnapshot",
                table: "OrderItems",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MainLecturerSnapshot",
                table: "OrderItems",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "SemesterNameSnapshot",
                table: "OrderItems",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "StartDateSnapshot",
                table: "OrderItems",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TitlePrefix",
                table: "Lecturers",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AlterColumn<string>(
                name: "Code",
                table: "Courses",
                type: "nvarchar(450)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.CreateTable(
                name: "Semesters",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    Type = table.Column<int>(type: "int", nullable: false),
                    AcademicYearStart = table.Column<int>(type: "int", nullable: false),
                    AcademicYearEnd = table.Column<int>(type: "int", nullable: false),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EndDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Semesters", x => x.Id);
                });

            migrationBuilder.Sql("""
                SET IDENTITY_INSERT [Semesters] ON;

                INSERT INTO [Semesters]
                    ([Id], [Name], [Type], [AcademicYearStart], [AcademicYearEnd], [StartDate], [EndDate], [CreateDatetimeAt], [EditDatetimeAt], [DeleteDatetimeAt], [IsDeleted])
                VALUES
                    (1, N'legacy 2025/2026', 0, 2025, 2026, '2025-10-01T00:00:00', '2026-02-28T23:59:59', SYSUTCDATETIME(), NULL, NULL, 0);

                SET IDENTITY_INSERT [Semesters] OFF;
                """);

            migrationBuilder.CreateTable(
                name: "CourseEditions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    SemesterId = table.Column<int>(type: "int", nullable: false),
                    EditionCode = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(10,2)", precision: 10, scale: 2, nullable: false),
                    Capacity = table.Column<int>(type: "int", nullable: false),
                    EnrollmentStartAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    EnrollmentEndAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EndDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsCertified = table.Column<bool>(type: "bit", nullable: false),
                    IsTranscriptAvailable = table.Column<bool>(type: "bit", nullable: false),
                    IsSubsidized = table.Column<bool>(type: "bit", nullable: false),
                    TotalDurationMinutes = table.Column<int>(type: "int", nullable: false),
                    LectureDurationMinutes = table.Column<int>(type: "int", nullable: false),
                    ExerciseDurationMinutes = table.Column<int>(type: "int", nullable: false),
                    ProjectDurationMinutes = table.Column<int>(type: "int", nullable: false),
                    DefaultLocation = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DefaultDeliveryMode = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CourseEditions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseEditions_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseEditions_Semesters_SemesterId",
                        column: x => x.SemesterId,
                        principalTable: "Semesters",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.Sql("""
                SET IDENTITY_INSERT [CourseEditions] ON;

                INSERT INTO [CourseEditions]
                    ([Id], [CourseId], [SemesterId], [EditionCode], [IsActive], [Status], [Price], [Capacity], [EnrollmentStartAt], [EnrollmentEndAt], [StartDate], [EndDate], [IsCertified], [IsTranscriptAvailable], [IsSubsidized], [TotalDurationMinutes], [LectureDurationMinutes], [ExerciseDurationMinutes], [ProjectDurationMinutes], [DefaultLocation], [DefaultDeliveryMode], [CreateDatetimeAt], [EditDatetimeAt], [DeleteDatetimeAt], [IsDeleted])
                SELECT
                    [Id],
                    [Id],
                    1,
                    [Code],
                    CASE WHEN [IsDeleted] = 1 THEN CAST(0 AS bit) ELSE CAST(1 AS bit) END,
                    CASE WHEN [IsDeleted] = 1 THEN 6 ELSE 1 END,
                    [Price],
                    1000,
                    NULL,
                    NULL,
                    [CreateDatetimeAt],
                    COALESCE([EditDatetimeAt], [CreateDatetimeAt]),
                    CAST(0 AS bit),
                    CAST(0 AS bit),
                    CAST(0 AS bit),
                    0,
                    0,
                    0,
                    0,
                    N'',
                    N'',
                    [CreateDatetimeAt],
                    [EditDatetimeAt],
                    [DeleteDatetimeAt],
                    [IsDeleted]
                FROM [Courses];

                SET IDENTITY_INSERT [CourseEditions] OFF;
                """);

            migrationBuilder.CreateTable(
                name: "CourseEditionLecturers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseEditionId = table.Column<int>(type: "int", nullable: false),
                    LecturerId = table.Column<int>(type: "int", nullable: false),
                    RoleType = table.Column<int>(type: "int", nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CourseEditionLecturers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseEditionLecturers_CourseEditions_CourseEditionId",
                        column: x => x.CourseEditionId,
                        principalTable: "CourseEditions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseEditionLecturers_Lecturers_LecturerId",
                        column: x => x.LecturerId,
                        principalTable: "Lecturers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.Sql("""
                INSERT INTO [CourseEditionLecturers]
                    ([CourseEditionId], [LecturerId], [RoleType], [CreateDatetimeAt], [EditDatetimeAt], [DeleteDatetimeAt], [IsDeleted])
                SELECT
                    [Id],
                    [LecturerId],
                    0,
                    [CreateDatetimeAt],
                    [EditDatetimeAt],
                    [DeleteDatetimeAt],
                    [IsDeleted]
                FROM [Courses];
                """);

            migrationBuilder.CreateTable(
                name: "CourseMeetings",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseEditionId = table.Column<int>(type: "int", nullable: false),
                    LecturerId = table.Column<int>(type: "int", nullable: false),
                    MeetingType = table.Column<int>(type: "int", nullable: false),
                    StartAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EndAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Location = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    DeliveryMode = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    CancellationReason = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    RescheduledFromMeetingId = table.Column<int>(type: "int", nullable: true),
                    Topic = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreateDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EditDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeleteDatetimeAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CourseMeetings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseMeetings_CourseEditions_CourseEditionId",
                        column: x => x.CourseEditionId,
                        principalTable: "CourseEditions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseMeetings_CourseMeetings_RescheduledFromMeetingId",
                        column: x => x.RescheduledFromMeetingId,
                        principalTable: "CourseMeetings",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseMeetings_Lecturers_LecturerId",
                        column: x => x.LecturerId,
                        principalTable: "Lecturers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.Sql("""
                UPDATE [orderItem]
                SET
                    [DeliveryModeSnapshot] = N'',
                    [SemesterNameSnapshot] = N'legacy 2025/2026',
                    [CourseCodeSnapshot] = [course].[Code],
                    [CourseTitleSnapshot] = [course].[Title],
                    [MainLecturerSnapshot] = LTRIM(RTRIM(CONCAT(
                        CASE
                            WHEN NULLIF([lecturer].[TitlePrefix], N'') IS NULL THEN N''
                            ELSE [lecturer].[TitlePrefix] + N' '
                        END,
                        ISNULL([lecturer].[FirstName], N''),
                        N' ',
                        ISNULL([lecturer].[LastName], N'')))),
                    [StartDateSnapshot] = [courseEdition].[StartDate],
                    [EndDateSnapshot] = [courseEdition].[EndDate]
                FROM [OrderItems] AS [orderItem]
                INNER JOIN [Courses] AS [course] ON [course].[Id] = [orderItem].[CourseId]
                INNER JOIN [CourseEditions] AS [courseEdition] ON [courseEdition].[Id] = [course].[Id]
                LEFT JOIN [Lecturers] AS [lecturer] ON [lecturer].[Id] = [course].[LecturerId];
                """);

            migrationBuilder.DropIndex(
                name: "IX_Courses_LecturerId",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "LecturerId",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "Price",
                table: "Courses");

            migrationBuilder.RenameColumn(
                name: "CourseId",
                table: "OrderItems",
                newName: "CourseEditionId");

            migrationBuilder.RenameIndex(
                name: "IX_OrderItems_CourseId",
                table: "OrderItems",
                newName: "IX_OrderItems_CourseEditionId");

            migrationBuilder.RenameColumn(
                name: "CourseId",
                table: "Enrollments",
                newName: "CourseEditionId");

            migrationBuilder.RenameIndex(
                name: "IX_Enrollments_CourseId",
                table: "Enrollments",
                newName: "IX_Enrollments_CourseEditionId");

            migrationBuilder.CreateIndex(
                name: "IX_Courses_Code",
                table: "Courses",
                column: "Code",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseEditionLecturers_CourseEditionId_RoleType",
                table: "CourseEditionLecturers",
                columns: new[] { "CourseEditionId", "RoleType" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseEditionLecturers_LecturerId",
                table: "CourseEditionLecturers",
                column: "LecturerId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseEditions_CourseId",
                table: "CourseEditions",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseEditions_EditionCode",
                table: "CourseEditions",
                column: "EditionCode",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseEditions_SemesterId",
                table: "CourseEditions",
                column: "SemesterId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseMeetings_CourseEditionId",
                table: "CourseMeetings",
                column: "CourseEditionId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseMeetings_LecturerId",
                table: "CourseMeetings",
                column: "LecturerId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseMeetings_RescheduledFromMeetingId",
                table: "CourseMeetings",
                column: "RescheduledFromMeetingId");

            migrationBuilder.CreateIndex(
                name: "IX_Semesters_Name",
                table: "Semesters",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_Enrollments_CourseEditions_CourseEditionId",
                table: "Enrollments",
                column: "CourseEditionId",
                principalTable: "CourseEditions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_OrderItems_CourseEditions_CourseEditionId",
                table: "OrderItems",
                column: "CourseEditionId",
                principalTable: "CourseEditions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Enrollments_CourseEditions_CourseEditionId",
                table: "Enrollments");

            migrationBuilder.DropForeignKey(
                name: "FK_OrderItems_CourseEditions_CourseEditionId",
                table: "OrderItems");

            migrationBuilder.AddColumn<int>(
                name: "LecturerId",
                table: "Courses",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "Price",
                table: "Courses",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.Sql("""
                UPDATE [orderItem]
                SET [CourseEditionId] = [courseEdition].[CourseId]
                FROM [OrderItems] AS [orderItem]
                INNER JOIN [CourseEditions] AS [courseEdition] ON [courseEdition].[Id] = [orderItem].[CourseEditionId];

                UPDATE [enrollment]
                SET [CourseEditionId] = [courseEdition].[CourseId]
                FROM [Enrollments] AS [enrollment]
                INNER JOIN [CourseEditions] AS [courseEdition] ON [courseEdition].[Id] = [enrollment].[CourseEditionId];

                UPDATE [course]
                SET
                    [Price] = ISNULL([legacyEdition].[Price], 0),
                    [LecturerId] = ISNULL([legacyLecturer].[LecturerId], 0)
                FROM [Courses] AS [course]
                OUTER APPLY
                (
                    SELECT TOP (1) [courseEdition].[Id], [courseEdition].[Price]
                    FROM [CourseEditions] AS [courseEdition]
                    WHERE [courseEdition].[CourseId] = [course].[Id]
                    ORDER BY CASE WHEN [courseEdition].[Id] = [course].[Id] THEN 0 ELSE 1 END, [courseEdition].[Id]
                ) AS [legacyEdition]
                OUTER APPLY
                (
                    SELECT TOP (1) [assignment].[LecturerId]
                    FROM [CourseEditionLecturers] AS [assignment]
                    WHERE [assignment].[CourseEditionId] = [legacyEdition].[Id]
                    ORDER BY CASE WHEN [assignment].[RoleType] = 0 THEN 0 ELSE 1 END, [assignment].[Id]
                ) AS [legacyLecturer];

                DECLARE @FallbackLecturerId int =
                (
                    SELECT TOP (1) [Id]
                    FROM [Lecturers]
                    ORDER BY [Id]
                );

                UPDATE [Courses]
                SET [LecturerId] = @FallbackLecturerId
                WHERE [LecturerId] = 0 AND @FallbackLecturerId IS NOT NULL;
                """);

            migrationBuilder.CreateIndex(
                name: "IX_Courses_LecturerId",
                table: "Courses",
                column: "LecturerId");

            migrationBuilder.DropTable(
                name: "CourseEditionLecturers");

            migrationBuilder.DropTable(
                name: "CourseMeetings");

            migrationBuilder.DropTable(
                name: "CourseEditions");

            migrationBuilder.DropTable(
                name: "Semesters");

            migrationBuilder.DropIndex(
                name: "IX_Courses_Code",
                table: "Courses");

            migrationBuilder.DropColumn(
                name: "DeliveryModeSnapshot",
                table: "OrderItems");

            migrationBuilder.DropColumn(
                name: "EndDateSnapshot",
                table: "OrderItems");

            migrationBuilder.DropColumn(
                name: "MainLecturerSnapshot",
                table: "OrderItems");

            migrationBuilder.DropColumn(
                name: "SemesterNameSnapshot",
                table: "OrderItems");

            migrationBuilder.DropColumn(
                name: "StartDateSnapshot",
                table: "OrderItems");

            migrationBuilder.DropColumn(
                name: "TitlePrefix",
                table: "Lecturers");

            migrationBuilder.RenameColumn(
                name: "CourseEditionId",
                table: "OrderItems",
                newName: "CourseId");

            migrationBuilder.RenameIndex(
                name: "IX_OrderItems_CourseEditionId",
                table: "OrderItems",
                newName: "IX_OrderItems_CourseId");

            migrationBuilder.RenameColumn(
                name: "CourseEditionId",
                table: "Enrollments",
                newName: "CourseId");

            migrationBuilder.RenameIndex(
                name: "IX_Enrollments_CourseEditionId",
                table: "Enrollments",
                newName: "IX_Enrollments_CourseId");

            migrationBuilder.AlterColumn<string>(
                name: "Code",
                table: "Courses",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)");

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_Lecturers_LecturerId",
                table: "Courses",
                column: "LecturerId",
                principalTable: "Lecturers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Enrollments_Courses_CourseId",
                table: "Enrollments",
                column: "CourseId",
                principalTable: "Courses",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_OrderItems_Courses_CourseId",
                table: "OrderItems",
                column: "CourseId",
                principalTable: "Courses",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
