using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Users
{
    public class CreateUserRequest
    {
        [Required]
        public string UserName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;

        public bool IsEmailConfirmed { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
