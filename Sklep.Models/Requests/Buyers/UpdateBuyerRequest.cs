using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Buyers
{
    public class UpdateBuyerRequest
    {
        [Range(1, int.MaxValue, ErrorMessage = "Nieprawidłowy identyfikator kupującego.")]
        public int Id { get; set; }

        [Required(ErrorMessage = "Uzupełnij login.")]
        [StringLength(100, ErrorMessage = "Login może mieć maksymalnie 100 znaków.")]
        public string UserName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Uzupełnij e-mail.")]
        [EmailAddress(ErrorMessage = "Podaj poprawny e-mail.")]
        [StringLength(200, ErrorMessage = "E-mail może mieć maksymalnie 200 znaków.")]
        public string Email { get; set; } = string.Empty;

        public bool IsEmailConfirmed { get; set; }
        public bool IsActive { get; set; } = true;

        [Required(ErrorMessage = "Uzupełnij imię.")]
        [StringLength(100, ErrorMessage = "Imię może mieć maksymalnie 100 znaków.")]
        public string FirstName { get; set; } = string.Empty;

        [StringLength(100, ErrorMessage = "Drugie imię może mieć maksymalnie 100 znaków.")]
        public string MiddleName { get; set; } = string.Empty;

        [Required(ErrorMessage = "Uzupełnij nazwisko.")]
        [StringLength(100, ErrorMessage = "Nazwisko może mieć maksymalnie 100 znaków.")]
        public string LastName { get; set; } = string.Empty;

        [StringLength(20, ErrorMessage = "PESEL może mieć maksymalnie 20 znaków.")]
        public string Pesel { get; set; } = string.Empty;

        public int Gender { get; set; }
        public DateOnly? BirthDate { get; set; }

        [StringLength(50, ErrorMessage = "Telefon może mieć maksymalnie 50 znaków.")]
        public string ContactPhoneNumber { get; set; } = string.Empty;

        [EmailAddress(ErrorMessage = "Podaj poprawny e-mail kontaktowy.")]
        [StringLength(200, ErrorMessage = "E-mail kontaktowy może mieć maksymalnie 200 znaków.")]
        public string ContactEmail { get; set; } = string.Empty;

        public int IdentityDocumentType { get; set; }

        [StringLength(50, ErrorMessage = "Numer dokumentu może mieć maksymalnie 50 znaków.")]
        public string IdentityDocumentNumber { get; set; } = string.Empty;

        [StringLength(100, ErrorMessage = "Kraj może mieć maksymalnie 100 znaków.")]
        public string Country { get; set; } = string.Empty;

        [StringLength(100, ErrorMessage = "Miasto może mieć maksymalnie 100 znaków.")]
        public string City { get; set; } = string.Empty;

        [StringLength(100, ErrorMessage = "Ulica może mieć maksymalnie 100 znaków.")]
        public string Street { get; set; } = string.Empty;

        [StringLength(20, ErrorMessage = "Numer domu może mieć maksymalnie 20 znaków.")]
        public string HouseNumber { get; set; } = string.Empty;

        [StringLength(20, ErrorMessage = "Numer lokalu może mieć maksymalnie 20 znaków.")]
        public string ApartmentNumber { get; set; } = string.Empty;

        [StringLength(20, ErrorMessage = "Kod pocztowy może mieć maksymalnie 20 znaków.")]
        public string PostalCode { get; set; } = string.Empty;

        [StringLength(100, ErrorMessage = "Poczta może mieć maksymalnie 100 znaków.")]
        public string PostOffice { get; set; } = string.Empty;

        public int InvoiceBuyerKind { get; set; }

        [StringLength(256, ErrorMessage = "Nazwa firmy może mieć maksymalnie 256 znaków.")]
        public string CompanyName { get; set; } = string.Empty;

        [StringLength(20, ErrorMessage = "NIP może mieć maksymalnie 20 znaków.")]
        public string Nip { get; set; } = string.Empty;
    }
}
