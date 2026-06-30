using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations;

/// <inheritdoc />
[DbContext(typeof(SklepDbContext))]
[Migration("20260625120000_AddStudyPlanFirstSemesterType")]
public partial class AddStudyPlanFirstSemesterType : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "FirstSemesterType",
            table: "StudyPlans",
            type: "int",
            nullable: false,
            defaultValue: 0);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "FirstSemesterType",
            table: "StudyPlans");
    }
}
