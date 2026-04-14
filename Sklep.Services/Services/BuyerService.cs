using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Buyers;
using Sklep.Models.Requests.Buyers;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class BuyerService : BaseService, IBuyerService
    {
        public BuyerService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<BuyerDto>> GetAllBuyers()
        {
            var buyers = await _context.BuyerProfiles
                .AsNoTracking()
                .Where(buyer => !buyer.IsDeleted && buyer.User != null && !buyer.User.IsDeleted)
                .Include(buyer => buyer.User)
                .Include(buyer => buyer.Orders.Where(order => !order.IsDeleted))
                .OrderBy(buyer => buyer.LastName)
                .ThenBy(buyer => buyer.FirstName)
                .ToListAsync();

            return buyers.Select(MapBuyerDto).ToList();
        }

        public async Task<BuyerDto?> GetBuyer(int id)
        {
            var buyer = await _context.BuyerProfiles
                .AsNoTracking()
                .Where(item => !item.IsDeleted && item.Id == id && item.User != null && !item.User.IsDeleted)
                .Include(item => item.User)
                .Include(item => item.Orders.Where(order => !order.IsDeleted))
                .FirstOrDefaultAsync();

            return buyer is null ? null : MapBuyerDto(buyer);
        }

        public async Task CreateBuyer(CreateBuyerRequest request)
        {
            await EnsureUniqueUserData(request.UserName, request.Email);

            var user = new User
            {
                UserName = request.UserName.Trim(),
                Email = request.Email.Trim(),
                PasswordHash = "buyer-admin-created",
                IsEmailConfirmed = request.IsEmailConfirmed,
                IsActive = request.IsActive,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var buyer = new BuyerProfile
            {
                UserId = user.Id,
                FirstName = request.FirstName.Trim(),
                MiddleName = request.MiddleName.Trim(),
                LastName = request.LastName.Trim(),
                Pesel = request.Pesel.Trim(),
                Gender = (Gender)request.Gender,
                BirthDate = request.BirthDate,
                ContactPhoneNumber = request.ContactPhoneNumber.Trim(),
                ContactEmail = string.IsNullOrWhiteSpace(request.ContactEmail)
                    ? request.Email.Trim()
                    : request.ContactEmail.Trim(),
                IdentityDocumentType = (IdentityDocumentType)request.IdentityDocumentType,
                IdentityDocumentNumber = request.IdentityDocumentNumber.Trim(),
                Country = request.Country.Trim(),
                City = request.City.Trim(),
                Street = request.Street.Trim(),
                HouseNumber = request.HouseNumber.Trim(),
                ApartmentNumber = request.ApartmentNumber.Trim(),
                PostalCode = request.PostalCode.Trim(),
                PostOffice = request.PostOffice.Trim(),
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            _context.BuyerProfiles.Add(buyer);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateBuyer(UpdateBuyerRequest request)
        {
            var buyer = await _context.BuyerProfiles
                .Include(item => item.User)
                .FirstOrDefaultAsync(item => item.Id == request.Id && !item.IsDeleted);

            if (buyer is null || buyer.User is null || buyer.User.IsDeleted)
            {
                return;
            }

            await EnsureUniqueUserData(request.UserName, request.Email, buyer.UserId);

            buyer.User.UserName = request.UserName.Trim();
            buyer.User.Email = request.Email.Trim();
            buyer.User.IsEmailConfirmed = request.IsEmailConfirmed;
            buyer.User.IsActive = request.IsActive;
            buyer.User.EditDatetimeAt = DateTime.UtcNow;

            buyer.FirstName = request.FirstName.Trim();
            buyer.MiddleName = request.MiddleName.Trim();
            buyer.LastName = request.LastName.Trim();
            buyer.Pesel = request.Pesel.Trim();
            buyer.Gender = (Gender)request.Gender;
            buyer.BirthDate = request.BirthDate;
            buyer.ContactPhoneNumber = request.ContactPhoneNumber.Trim();
            buyer.ContactEmail = string.IsNullOrWhiteSpace(request.ContactEmail)
                ? request.Email.Trim()
                : request.ContactEmail.Trim();
            buyer.IdentityDocumentType = (IdentityDocumentType)request.IdentityDocumentType;
            buyer.IdentityDocumentNumber = request.IdentityDocumentNumber.Trim();
            buyer.Country = request.Country.Trim();
            buyer.City = request.City.Trim();
            buyer.Street = request.Street.Trim();
            buyer.HouseNumber = request.HouseNumber.Trim();
            buyer.ApartmentNumber = request.ApartmentNumber.Trim();
            buyer.PostalCode = request.PostalCode.Trim();
            buyer.PostOffice = request.PostOffice.Trim();
            buyer.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteBuyer(int id)
        {
            var buyer = await _context.BuyerProfiles
                .Include(item => item.User)
                .Include(item => item.Orders)
                .Include(item => item.Addresses)
                .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

            if (buyer is null)
            {
                return;
            }

            if (buyer.Orders.Any(order => !order.IsDeleted))
            {
                throw new InvalidOperationException("Nie można usunąć kupującego, który posiada zamówienia.");
            }

            var utcNow = DateTime.UtcNow;

            buyer.IsDeleted = true;
            buyer.DeleteDatetimeAt = utcNow;

            if (buyer.User is not null && !buyer.User.IsDeleted)
            {
                buyer.User.IsDeleted = true;
                buyer.User.DeleteDatetimeAt = utcNow;
                buyer.User.IsActive = false;
            }

            foreach (var address in buyer.Addresses.Where(address => !address.IsDeleted))
            {
                address.IsDeleted = true;
                address.DeleteDatetimeAt = utcNow;
            }

            await _context.SaveChangesAsync();
        }

        private async Task EnsureUniqueUserData(string userName, string email, int? currentUserId = null)
        {
            var normalizedUserName = userName.Trim();
            var normalizedEmail = email.Trim();

            var userNameExists = await _context.Users.AnyAsync(user =>
                user.UserName == normalizedUserName &&
                (!currentUserId.HasValue || user.Id != currentUserId.Value));

            if (userNameExists)
            {
                throw new InvalidOperationException("Podana nazwa użytkownika już istnieje.");
            }

            var emailExists = await _context.Users.AnyAsync(user =>
                user.Email == normalizedEmail &&
                (!currentUserId.HasValue || user.Id != currentUserId.Value));

            if (emailExists)
            {
                throw new InvalidOperationException("Podany adres e-mail już istnieje.");
            }
        }

        private static BuyerDto MapBuyerDto(BuyerProfile buyer)
        {
            var orderCount = buyer.Orders.Count;
            var totalSpent = buyer.Orders.Sum(order => order.TotalAmount);

            return new BuyerDto
            {
                Id = buyer.Id,
                UserId = buyer.UserId,
                UserName = buyer.User?.UserName ?? string.Empty,
                Email = buyer.User?.Email ?? buyer.ContactEmail,
                IsEmailConfirmed = buyer.User?.IsEmailConfirmed ?? false,
                IsActive = buyer.User?.IsActive ?? false,
                FirstName = buyer.FirstName,
                MiddleName = buyer.MiddleName,
                LastName = buyer.LastName,
                FullName = BuildFullName(buyer.FirstName, buyer.MiddleName, buyer.LastName),
                Pesel = buyer.Pesel,
                Gender = (int)buyer.Gender,
                GenderLabel = GetGenderLabel(buyer.Gender),
                BirthDate = buyer.BirthDate,
                ContactPhoneNumber = buyer.ContactPhoneNumber,
                ContactEmail = buyer.ContactEmail,
                IdentityDocumentType = (int)buyer.IdentityDocumentType,
                IdentityDocumentTypeLabel = GetIdentityDocumentTypeLabel(buyer.IdentityDocumentType),
                IdentityDocumentNumber = buyer.IdentityDocumentNumber,
                Country = buyer.Country,
                City = buyer.City,
                Street = buyer.Street,
                HouseNumber = buyer.HouseNumber,
                ApartmentNumber = buyer.ApartmentNumber,
                PostalCode = buyer.PostalCode,
                PostOffice = buyer.PostOffice,
                OrderCount = orderCount,
                TotalSpent = totalSpent,
                Status = CalculateStatus(orderCount, totalSpent)
            };
        }

        private static string BuildFullName(string firstName, string middleName, string lastName)
        {
            return string.Join(
                " ",
                new[] { firstName, middleName, lastName }
                    .Where(value => !string.IsNullOrWhiteSpace(value))
                    .Select(value => value.Trim()));
        }

        private static string CalculateStatus(int orderCount, decimal totalSpent)
        {
            if (orderCount >= 10 || totalSpent >= 3000m)
            {
                return "VIP";
            }

            if (orderCount >= 2 || totalSpent > 0m)
            {
                return "Aktywny";
            }

            return "Nowy";
        }

        private static string GetGenderLabel(Gender gender)
        {
            return gender switch
            {
                Gender.Female => "Kobieta",
                Gender.Male => "Mezczyzna",
                Gender.NonBinary => "Niebinarna",
                _ => "Nieznana"
            };
        }

        private static string GetIdentityDocumentTypeLabel(IdentityDocumentType identityDocumentType)
        {
            return identityDocumentType switch
            {
                IdentityDocumentType.NationalIdCard => "Dowod osobisty",
                IdentityDocumentType.Passport => "Paszport",
                IdentityDocumentType.ResidenceCard => "Karta pobytu",
                IdentityDocumentType.DrivingLicense => "Prawo jazdy",
                _ => "Inny"
            };
        }
    }
}
