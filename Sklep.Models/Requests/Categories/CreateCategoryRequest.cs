using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Categories
{
    public class CreateCategoryRequest
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;
    }
}