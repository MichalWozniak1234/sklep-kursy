namespace Sklep.Models.DTO.Auth
{
    public class CurrentUserDto
    {
        public string Id { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PortalZone { get; set; } = PortalZoneNames.Public;
        public bool IsEmailConfirmed { get; set; }
        public bool IsActive { get; set; }
        public IList<string> Roles { get; set; } = new List<string>();
        public int? BuyerProfileId { get; set; }
        public bool HasBuyerProfile { get; set; }
        public int? StudentProfileId { get; set; }
        public bool HasStudentProfile { get; set; }
        public bool HasLinkedPortalStudentAccount { get; set; }
        public int? WorkerId { get; set; }
        public bool HasWorkerProfile { get; set; }
        public int? LecturerId { get; set; }
        public bool HasLecturerProfile { get; set; }
        public string InstitutionalEmail { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public IList<string> PortalFunctions { get; set; } = new List<string>();
    }
}
