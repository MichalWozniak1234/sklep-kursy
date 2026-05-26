using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Categories
{
    public class CreateCategoryRequest
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [StringLength(64)]
        public string Icon { get; set; } = "bi-tag";

        public bool IsVisibleOnPortal { get; set; } = true;
    }
}