namespace Sklep.Models.DTO.Categories
{
    public class CategoryDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Icon { get; set; } = "bi-tag";

        public bool IsVisibleOnPortal { get; set; } = true;
    }
}