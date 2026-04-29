using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class Address : Rekord
{
    public int Id { get; set; }
    public string? UserId { get; set; }
    public User? User { get; set; }
    public int? BuyerProfileId { get; set; }
    public BuyerProfile? BuyerProfile { get; set; }
    public AddressType AddressType { get; set; } = AddressType.Residential;
    public string Country { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Street { get; set; } = string.Empty;
    public string HouseNumber { get; set; } = string.Empty;
    public string ApartmentNumber { get; set; } = string.Empty;
    public string PostalCode { get; set; } = string.Empty;
    public string PostOffice { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
}
