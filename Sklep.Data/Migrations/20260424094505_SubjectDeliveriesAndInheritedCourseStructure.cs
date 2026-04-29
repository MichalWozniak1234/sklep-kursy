using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class SubjectDeliveriesAndInheritedCourseStructure : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CourseDeliveries_CourseId_CourseDeliveryFormId_SortOrder",
                table: "CourseDeliveries");

            migrationBuilder.AddColumn<int>(
                name: "CourseDeliveryId",
                table: "CourseMeetings",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "SubjectDeliveryId",
                table: "CourseDeliveries",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "SubjectDeliveries",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SubjectId = table.Column<int>(type: "int", nullable: false),
                    CourseDeliveryFormId = table.Column<int>(type: "int", nullable: false),
                    DurationMinutes = table.Column<int>(type: "int", nullable: false),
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
                    table.PrimaryKey("PK_SubjectDeliveries", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SubjectDeliveries_CourseDeliveryForms_CourseDeliveryFormId",
                        column: x => x.CourseDeliveryFormId,
                        principalTable: "CourseDeliveryForms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_SubjectDeliveries_Subjects_SubjectId",
                        column: x => x.SubjectId,
                        principalTable: "Subjects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.Sql(
                """
                ;WITH RankedSubjectDeliveries AS
                (
                    SELECT
                        c.SubjectId,
                        cd.CourseDeliveryFormId,
                        cd.DurationMinutes,
                        cd.SortOrder,
                        MIN(cd.CreateDatetimeAt) AS CreateDatetimeAt,
                        ROW_NUMBER() OVER
                        (
                            PARTITION BY c.SubjectId, cd.SortOrder
                            ORDER BY COUNT(*) DESC,
                                     MAX(cd.CreateDatetimeAt) DESC,
                                     cd.CourseDeliveryFormId,
                                     cd.DurationMinutes
                        ) AS RowNumber
                    FROM CourseDeliveries cd
                    INNER JOIN Courses c ON c.Id = cd.CourseId
                    GROUP BY
                        c.SubjectId,
                        cd.CourseDeliveryFormId,
                        cd.DurationMinutes,
                        cd.SortOrder
                )
                INSERT INTO SubjectDeliveries
                (
                    SubjectId,
                    CourseDeliveryFormId,
                    DurationMinutes,
                    SortOrder,
                    CreateDatetimeAt,
                    CreatedByUserId,
                    EditDatetimeAt,
                    EditedByUserId,
                    DeleteDatetimeAt,
                    DeletedByUserId,
                    IsDeleted
                )
                SELECT
                    ranked.SubjectId,
                    ranked.CourseDeliveryFormId,
                    ranked.DurationMinutes,
                    ranked.SortOrder,
                    ranked.CreateDatetimeAt,
                    NULL,
                    NULL,
                    NULL,
                    NULL,
                    NULL,
                    0
                FROM RankedSubjectDeliveries ranked
                WHERE ranked.RowNumber = 1;
                """);

            migrationBuilder.Sql(
                """
                UPDATE cd
                SET cd.SubjectDeliveryId = sd.Id
                FROM CourseDeliveries cd
                INNER JOIN Courses c ON c.Id = cd.CourseId
                INNER JOIN SubjectDeliveries sd
                    ON sd.SubjectId = c.SubjectId
                   AND sd.SortOrder = cd.SortOrder
                WHERE cd.SubjectDeliveryId IS NULL;
                """);

            migrationBuilder.Sql(
                """
                ;WITH LecturerAndTypeMatch AS
                (
                    SELECT
                        cm.Id AS CourseMeetingId,
                        MIN(cd.Id) AS CourseDeliveryId
                    FROM CourseMeetings cm
                    INNER JOIN CourseDeliveries cd ON cd.CourseId = cm.CourseId
                    INNER JOIN CourseDeliveryForms cdf ON cdf.Id = cd.CourseDeliveryFormId
                    WHERE cm.CourseDeliveryId IS NULL
                      AND cd.LecturerId = cm.LecturerId
                      AND
                      (
                          (cm.MeetingType = 1 AND cdf.Name = N'Cwiczenia')
                          OR (cm.MeetingType = 2 AND cdf.Name = N'Projekt')
                          OR (cm.MeetingType = 0 AND cdf.Name NOT IN (N'Cwiczenia', N'Projekt'))
                      )
                    GROUP BY cm.Id
                    HAVING COUNT(*) = 1
                )
                UPDATE cm
                SET cm.CourseDeliveryId = matches.CourseDeliveryId
                FROM CourseMeetings cm
                INNER JOIN LecturerAndTypeMatch matches ON matches.CourseMeetingId = cm.Id;

                ;WITH LecturerMatch AS
                (
                    SELECT
                        cm.Id AS CourseMeetingId,
                        MIN(cd.Id) AS CourseDeliveryId
                    FROM CourseMeetings cm
                    INNER JOIN CourseDeliveries cd ON cd.CourseId = cm.CourseId
                    WHERE cm.CourseDeliveryId IS NULL
                      AND cd.LecturerId = cm.LecturerId
                    GROUP BY cm.Id
                    HAVING COUNT(*) = 1
                )
                UPDATE cm
                SET cm.CourseDeliveryId = matches.CourseDeliveryId
                FROM CourseMeetings cm
                INNER JOIN LecturerMatch matches ON matches.CourseMeetingId = cm.Id;

                ;WITH TypeMatch AS
                (
                    SELECT
                        cm.Id AS CourseMeetingId,
                        MIN(cd.Id) AS CourseDeliveryId
                    FROM CourseMeetings cm
                    INNER JOIN CourseDeliveries cd ON cd.CourseId = cm.CourseId
                    INNER JOIN CourseDeliveryForms cdf ON cdf.Id = cd.CourseDeliveryFormId
                    WHERE cm.CourseDeliveryId IS NULL
                      AND
                      (
                          (cm.MeetingType = 1 AND cdf.Name = N'Cwiczenia')
                          OR (cm.MeetingType = 2 AND cdf.Name = N'Projekt')
                          OR (cm.MeetingType = 0 AND cdf.Name NOT IN (N'Cwiczenia', N'Projekt'))
                      )
                    GROUP BY cm.Id
                    HAVING COUNT(*) = 1
                )
                UPDATE cm
                SET cm.CourseDeliveryId = matches.CourseDeliveryId
                FROM CourseMeetings cm
                INNER JOIN TypeMatch matches ON matches.CourseMeetingId = cm.Id;

                ;WITH SingleDeliveryCourse AS
                (
                    SELECT
                        cd.CourseId,
                        MIN(cd.Id) AS CourseDeliveryId
                    FROM CourseDeliveries cd
                    GROUP BY cd.CourseId
                    HAVING COUNT(*) = 1
                )
                UPDATE cm
                SET cm.CourseDeliveryId = singleDelivery.CourseDeliveryId
                FROM CourseMeetings cm
                INNER JOIN SingleDeliveryCourse singleDelivery ON singleDelivery.CourseId = cm.CourseId
                WHERE cm.CourseDeliveryId IS NULL;
                """);

            migrationBuilder.Sql(
                """
                IF EXISTS
                (
                    SELECT 1
                    FROM CourseDeliveries
                    WHERE SubjectDeliveryId IS NULL
                )
                BEGIN
                    THROW 50000, N'Nie udalo sie uzupelnic SubjectDeliveryId dla wszystkich rekordow CourseDeliveries.', 1;
                END
                """);

            migrationBuilder.AlterColumn<int>(
                name: "SubjectDeliveryId",
                table: "CourseDeliveries",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_CourseMeetings_CourseDeliveryId",
                table: "CourseMeetings",
                column: "CourseDeliveryId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveries_CourseId_SortOrder",
                table: "CourseDeliveries",
                columns: new[] { "CourseId", "SortOrder" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveries_SubjectDeliveryId",
                table: "CourseDeliveries",
                column: "SubjectDeliveryId");

            migrationBuilder.CreateIndex(
                name: "IX_SubjectDeliveries_CourseDeliveryFormId",
                table: "SubjectDeliveries",
                column: "CourseDeliveryFormId");

            migrationBuilder.CreateIndex(
                name: "IX_SubjectDeliveries_SubjectId_SortOrder",
                table: "SubjectDeliveries",
                columns: new[] { "SubjectId", "SortOrder" },
                unique: true,
                filter: "[IsDeleted] = 0");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseDeliveries_SubjectDeliveries_SubjectDeliveryId",
                table: "CourseDeliveries",
                column: "SubjectDeliveryId",
                principalTable: "SubjectDeliveries",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CourseMeetings_CourseDeliveries_CourseDeliveryId",
                table: "CourseMeetings",
                column: "CourseDeliveryId",
                principalTable: "CourseDeliveries",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CourseDeliveries_SubjectDeliveries_SubjectDeliveryId",
                table: "CourseDeliveries");

            migrationBuilder.DropForeignKey(
                name: "FK_CourseMeetings_CourseDeliveries_CourseDeliveryId",
                table: "CourseMeetings");

            migrationBuilder.DropTable(
                name: "SubjectDeliveries");

            migrationBuilder.DropIndex(
                name: "IX_CourseMeetings_CourseDeliveryId",
                table: "CourseMeetings");

            migrationBuilder.DropIndex(
                name: "IX_CourseDeliveries_CourseId_SortOrder",
                table: "CourseDeliveries");

            migrationBuilder.DropIndex(
                name: "IX_CourseDeliveries_SubjectDeliveryId",
                table: "CourseDeliveries");

            migrationBuilder.DropColumn(
                name: "CourseDeliveryId",
                table: "CourseMeetings");

            migrationBuilder.DropColumn(
                name: "SubjectDeliveryId",
                table: "CourseDeliveries");

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveries_CourseId_CourseDeliveryFormId_SortOrder",
                table: "CourseDeliveries",
                columns: new[] { "CourseId", "CourseDeliveryFormId", "SortOrder" },
                unique: true,
                filter: "[IsDeleted] = 0");
        }
    }
}
