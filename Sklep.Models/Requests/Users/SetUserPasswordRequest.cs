using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Users
{
    public class SetUserPasswordRequest
    {
        [Range(1, int.MaxValue)]
        public int Id { get; set; }

        [Required]
        public string NewPassword { get; set; } = string.Empty;

        [Required]
        public string ConfirmPassword { get; set; } = string.Empty;
    }
}
