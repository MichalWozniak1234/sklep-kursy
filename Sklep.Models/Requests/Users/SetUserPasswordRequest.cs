using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Users
{
    public class SetUserPasswordRequest
    {
        [Required]
        public string Id { get; set; } = string.Empty;

        [Required]
        public string NewPassword { get; set; } = string.Empty;

        [Required]
        public string ConfirmPassword { get; set; } = string.Empty;
    }
}
