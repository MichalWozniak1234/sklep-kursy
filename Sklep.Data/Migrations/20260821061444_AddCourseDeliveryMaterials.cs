using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseDeliveryMaterials : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CourseDeliveryMaterialFolders",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    CourseDeliveryId = table.Column<int>(type: "int", nullable: false),
                    ParentFolderId = table.Column<int>(type: "int", nullable: true),
                    Name = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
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
                    table.PrimaryKey("PK_CourseDeliveryMaterialFolders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseDeliveryMaterialFolders_CourseDeliveries_CourseDeliveryId",
                        column: x => x.CourseDeliveryId,
                        principalTable: "CourseDeliveries",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseDeliveryMaterialFolders_CourseDeliveryMaterialFolders_ParentFolderId",
                        column: x => x.ParentFolderId,
                        principalTable: "CourseDeliveryMaterialFolders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseDeliveryMaterialFolders_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "CourseDeliveryMaterials",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    CourseDeliveryId = table.Column<int>(type: "int", nullable: false),
                    FolderId = table.Column<int>(type: "int", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    FileName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    AttachmentUrl = table.Column<string>(type: "nvarchar(max)", nullable: false),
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
                    table.PrimaryKey("PK_CourseDeliveryMaterials", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CourseDeliveryMaterials_CourseDeliveries_CourseDeliveryId",
                        column: x => x.CourseDeliveryId,
                        principalTable: "CourseDeliveries",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseDeliveryMaterials_CourseDeliveryMaterialFolders_FolderId",
                        column: x => x.FolderId,
                        principalTable: "CourseDeliveryMaterialFolders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_CourseDeliveryMaterials_Courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveryMaterialFolders_CourseDeliveryId_ParentFolderId_Name",
                table: "CourseDeliveryMaterialFolders",
                columns: new[] { "CourseDeliveryId", "ParentFolderId", "Name" },
                filter: "[IsDeleted] = 0");

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveryMaterialFolders_CourseId",
                table: "CourseDeliveryMaterialFolders",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveryMaterialFolders_ParentFolderId",
                table: "CourseDeliveryMaterialFolders",
                column: "ParentFolderId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveryMaterials_CourseDeliveryId",
                table: "CourseDeliveryMaterials",
                column: "CourseDeliveryId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveryMaterials_CourseId",
                table: "CourseDeliveryMaterials",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_CourseDeliveryMaterials_FolderId",
                table: "CourseDeliveryMaterials",
                column: "FolderId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CourseDeliveryMaterials");

            migrationBuilder.DropTable(
                name: "CourseDeliveryMaterialFolders");
        }
    }
}
