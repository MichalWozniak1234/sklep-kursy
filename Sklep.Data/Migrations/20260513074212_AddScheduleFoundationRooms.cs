using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddScheduleFoundationRooms : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "RequiresComputerRoom",
                table: "SubjectDeliveries",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "ChangeReason",
                table: "CourseMeetings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "RoomId",
                table: "CourseMeetings",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Rooms",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Capacity = table.Column<int>(type: "int", nullable: false),
                    IsOnline = table.Column<bool>(type: "bit", nullable: false),
                    IsComputerRoom = table.Column<bool>(type: "bit", nullable: false),
                    AllowsConcurrentMeetings = table.Column<bool>(type: "bit", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    SortOrder = table.Column<int>(type: "int", nullable: false),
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
                    table.PrimaryKey("PK_Rooms", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ScheduleHolidays",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Date = table.Column<DateOnly>(type: "date", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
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
                    table.PrimaryKey("PK_ScheduleHolidays", x => x.Id);
                });

            migrationBuilder.Sql("""
                INSERT INTO Rooms
                (
                    Name,
                    Capacity,
                    IsOnline,
                    IsComputerRoom,
                    AllowsConcurrentMeetings,
                    IsActive,
                    SortOrder,
                    CreateDatetimeAt,
                    IsDeleted
                )
                SELECT
                    SourceRooms.Name,
                    SourceRooms.Capacity,
                    SourceRooms.IsOnline,
                    SourceRooms.IsComputerRoom,
                    SourceRooms.AllowsConcurrentMeetings,
                    1,
                    SourceRooms.SortOrder,
                    SYSUTCDATETIME(),
                    0
                FROM
                (
                    SELECT
                        CONCAT('C', RIGHT(CONCAT('000', CAST(value AS varchar(3))), 3)) AS Name,
                        CASE value % 6
                            WHEN 0 THEN 60
                            WHEN 1 THEN 24
                            WHEN 2 THEN 30
                            WHEN 3 THEN 36
                            WHEN 4 THEN 42
                            ELSE 48
                        END AS Capacity,
                        CAST(0 AS bit) AS IsOnline,
                        CAST(CASE WHEN value IN (5, 7, 17, 25) THEN 1 ELSE 0 END AS bit) AS IsComputerRoom,
                        CAST(0 AS bit) AS AllowsConcurrentMeetings,
                        value AS SortOrder
                    FROM
                    (
                        VALUES
                            (1), (2), (3), (4), (5), (6), (7), (8), (9), (10),
                            (11), (12), (13), (14), (15), (16), (17), (18), (19), (20),
                            (21), (22), (23), (24), (25), (26), (27), (28), (29), (30)
                    ) RoomNumbers(value)

                    UNION ALL

                    SELECT 'Clouda', 1000, CAST(1 AS bit), CAST(0 AS bit), CAST(1 AS bit), 31

                    UNION ALL

                    SELECT 'Konferencja', 1000, CAST(1 AS bit), CAST(0 AS bit), CAST(1 AS bit), 32
                ) AS SourceRooms
                WHERE NOT EXISTS
                (
                    SELECT 1
                    FROM Rooms ExistingRooms
                    WHERE ExistingRooms.Name = SourceRooms.Name
                      AND ExistingRooms.IsDeleted = 0
                );
                """);

            migrationBuilder.Sql("""
                INSERT INTO DeliveryModes (Name, CreateDatetimeAt, IsDeleted)
                SELECT SourceModes.Name, SYSUTCDATETIME(), 0
                FROM
                (
                    SELECT 'Stacjonarnie' AS Name
                    UNION ALL SELECT 'Online'
                    UNION ALL SELECT 'Hybrydowo'
                ) SourceModes
                WHERE NOT EXISTS
                (
                    SELECT 1
                    FROM DeliveryModes ExistingModes
                    WHERE ExistingModes.Name = SourceModes.Name
                      AND ExistingModes.IsDeleted = 0
                );
                """);

            migrationBuilder.Sql("""
                UPDATE CourseMeetings
                SET CourseDeliveryId = COALESCE(
                    CourseMeetings.CourseDeliveryId,
                    (
                        SELECT TOP 1 CourseDeliveries.Id
                        FROM CourseDeliveries
                        WHERE CourseDeliveries.CourseId = CourseMeetings.CourseId
                          AND CourseDeliveries.IsDeleted = 0
                        ORDER BY CourseDeliveries.SortOrder, CourseDeliveries.Id
                    ),
                    (
                        SELECT TOP 1 CourseDeliveries.Id
                        FROM CourseDeliveries
                        WHERE CourseDeliveries.IsDeleted = 0
                        ORDER BY CourseDeliveries.Id
                    )
                )
                WHERE CourseDeliveryId IS NULL;
                """);

            migrationBuilder.Sql("""
                UPDATE CourseMeetings
                SET DeliveryModeId = COALESCE(
                    CourseMeetings.DeliveryModeId,
                    (
                        SELECT Courses.DefaultDeliveryModeId
                        FROM Courses
                        WHERE Courses.Id = CourseMeetings.CourseId
                    ),
                    (
                        SELECT TOP 1 DeliveryModes.Id
                        FROM DeliveryModes
                        WHERE DeliveryModes.Name = 'Stacjonarnie'
                          AND DeliveryModes.IsDeleted = 0
                        ORDER BY DeliveryModes.Id
                    ),
                    (
                        SELECT TOP 1 DeliveryModes.Id
                        FROM DeliveryModes
                        WHERE DeliveryModes.IsDeleted = 0
                        ORDER BY DeliveryModes.Id
                    )
                )
                WHERE DeliveryModeId IS NULL;
                """);

            migrationBuilder.Sql("""
                UPDATE CourseMeetings
                SET RoomId = COALESCE(
                    (
                        SELECT TOP 1 Rooms.Id
                        FROM Rooms
                        WHERE Rooms.Name = CourseMeetings.Location
                          AND Rooms.IsDeleted = 0
                        ORDER BY Rooms.Id
                    ),
                    (
                        SELECT TOP 1 Rooms.Id
                        FROM Rooms
                        WHERE Rooms.Name = 'Clouda'
                          AND Rooms.IsDeleted = 0
                        ORDER BY Rooms.Id
                    ),
                    (
                        SELECT TOP 1 Rooms.Id
                        FROM Rooms
                        WHERE Rooms.IsDeleted = 0
                        ORDER BY Rooms.SortOrder, Rooms.Id
                    )
                )
                WHERE RoomId IS NULL;
                """);

            migrationBuilder.AlterColumn<int>(
                name: "DeliveryModeId",
                table: "CourseMeetings",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "CourseDeliveryId",
                table: "CourseMeetings",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "RoomId",
                table: "CourseMeetings",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.DropColumn(
                name: "Location",
                table: "CourseMeetings");

            migrationBuilder.DropColumn(
                name: "MeetingType",
                table: "CourseMeetings");

            migrationBuilder.CreateIndex(
                name: "IX_CourseMeetings_RoomId",
                table: "CourseMeetings",
                column: "RoomId");

            migrationBuilder.CreateIndex(
                name: "IX_Rooms_Name",
                table: "Rooms",
                column: "Name",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleHolidays_Date",
                table: "ScheduleHolidays",
                column: "Date",
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseMeetings_Rooms_RoomId",
                table: "CourseMeetings",
                column: "RoomId",
                principalTable: "Rooms",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CourseMeetings_Rooms_RoomId",
                table: "CourseMeetings");

            migrationBuilder.DropIndex(
                name: "IX_CourseMeetings_RoomId",
                table: "CourseMeetings");

            migrationBuilder.DropColumn(
                name: "RequiresComputerRoom",
                table: "SubjectDeliveries");

            migrationBuilder.AddColumn<string>(
                name: "Location",
                table: "CourseMeetings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "MeetingType",
                table: "CourseMeetings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.Sql("""
                UPDATE CourseMeetings
                SET Location = COALESCE(
                    (
                        SELECT TOP 1 Rooms.Name
                        FROM Rooms
                        WHERE Rooms.Id = CourseMeetings.RoomId
                    ),
                    ''
                );
                """);

            migrationBuilder.DropColumn(
                name: "RoomId",
                table: "CourseMeetings");

            migrationBuilder.DropColumn(
                name: "ChangeReason",
                table: "CourseMeetings");

            migrationBuilder.AlterColumn<int>(
                name: "DeliveryModeId",
                table: "CourseMeetings",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AlterColumn<int>(
                name: "CourseDeliveryId",
                table: "CourseMeetings",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.DropTable(
                name: "Rooms");

            migrationBuilder.DropTable(
                name: "ScheduleHolidays");
        }
    }
}
