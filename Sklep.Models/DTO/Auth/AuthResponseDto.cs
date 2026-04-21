namespace Sklep.Models.DTO.Auth
{
    public class AuthResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public DateTime ExpiresAtUtc { get; set; }
        public CurrentUserDto User { get; set; } = new();
    }
}
