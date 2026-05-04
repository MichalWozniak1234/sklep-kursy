using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Sklep.Data.Data;

#nullable disable

namespace Sklep.Data.Migrations
{
    /// <inheritdoc />
    [DbContext(typeof(SklepDbContext))]
    [Migration("20260504061000_AddSuggestedPriceToSubjects")]
    public partial class AddSuggestedPriceToSubjects : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "SuggestedPrice",
                table: "Subjects",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.Sql("""
                UPDATE subject
                SET SuggestedPrice = price.SuggestedPrice
                FROM Subjects subject
                INNER JOIN (
                    SELECT
                        delivery.SubjectId,
                        ROUND(SUM(CAST(delivery.DurationMinutes AS decimal(18, 4)) / 60 * form.HourlyRate), 0) AS SuggestedPrice
                    FROM SubjectDeliveries delivery
                    INNER JOIN CourseDeliveryForms form ON form.Id = delivery.CourseDeliveryFormId
                    WHERE delivery.IsDeleted = 0
                    GROUP BY delivery.SubjectId
                ) price ON price.SubjectId = subject.Id;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SuggestedPrice",
                table: "Subjects");
        }
    }
}
