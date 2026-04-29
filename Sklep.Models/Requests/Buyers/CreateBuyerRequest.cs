using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Buyers
{
    public class CreateBuyerRequest
    {
        [Required]
        public string UserId { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [StringLength(100)]
        public string MiddleName { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string LastName { get; set; } = string.Empty;

        [StringLength(20)]
        public string Pesel { get; set; } = string.Empty;

        public int Gender { get; set; }
        public DateOnly? BirthDate { get; set; }

        [StringLength(50)]
        public string ContactPhoneNumber { get; set; } = string.Empty;

        [EmailAddress]
        [StringLength(200)]
        public string ContactEmail { get; set; } = string.Empty;

        public int IdentityDocumentType { get; set; }

        [StringLength(50)]
        public string IdentityDocumentNumber { get; set; } = string.Empty;

        [StringLength(100)]
        public string Country { get; set; } = string.Empty;

        [StringLength(100)]
        public string City { get; set; } = string.Empty;

        [StringLength(100)]
        public string Street { get; set; } = string.Empty;

        [StringLength(20)]
        public string HouseNumber { get; set; } = string.Empty;

        [StringLength(20)]
        public string ApartmentNumber { get; set; } = string.Empty;

        [StringLength(20)]
        public string PostalCode { get; set; } = string.Empty;

        [StringLength(100)]
        public string PostOffice { get; set; } = string.Empty;
    }
}
