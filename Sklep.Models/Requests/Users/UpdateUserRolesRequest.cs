using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Users
{
    public class UpdateUserRolesRequest
    {
        [Required]
        public string Id { get; set; } = string.Empty;

        public IList<string> Roles { get; set; } = new List<string>();
    }
}
