using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Categories
{
    public class UpdateCategoryRequest
    {
        [Range(1, int.MaxValue)]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;
    }
}