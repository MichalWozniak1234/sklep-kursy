using Microsoft.AspNetCore.Identity;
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
        private readonly UserManager<User> _userManager;

        public BuyerService(SklepDbContext context, UserManager<User> userManager)
            : base(context)
        {
            _userManager = userManager;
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

        public async Task<IList<BuyerAccountPickerDto>> GetAvailableAccounts()
        {
            return await _context.Users
                .AsNoTracking()
                .Where(user => !user.IsDeleted)
                .GroupJoin(
                    _context.BuyerProfiles.Where(profile => !profile.IsDeleted),
                    user => user.Id,
                    profile => profile.UserId,
                    (user, profiles) => new { user, hasBuyerProfile = profiles.Any() })
                .Where(item => !item.hasBuyerProfile)
                .OrderBy(item => item.user.UserName)
                .Select(item => new BuyerAccountPickerDto
                {
                    Id = item.user.Id,
                    UserName = item.user.UserName ?? string.Empty,
                    Email = item.user.Email ?? string.Empty,
                    IsEmailConfirmed = item.user.EmailConfirmed,
                    IsActive = item.user.IsActive
                })
                .ToListAsync();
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
            if (string.IsNullOrWhiteSpace(request.UserId))
            {
                throw new InvalidOperationException("Wybierz konto użytkownika.");
            }

            var user = await _context.Users
                .Include(item => item.BuyerProfile)
                .FirstOrDefaultAsync(item => item.Id == request.UserId);

            if (user is null || user.IsDeleted)
            {
                throw new InvalidOperationException("Wybrane konto użytkownika nie istnieje.");
            }

            if (user.BuyerProfile is not null && !user.BuyerProfile.IsDeleted)
            {
                throw new InvalidOperationException("To konto ma już przypisany profil kupującego.");
            }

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
                    ? (user.Email ?? string.Empty).Trim()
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

            buyer.User.UserName = request.UserName.Trim();
            buyer.User.Email = request.Email.Trim();
            buyer.User.EmailConfirmed = request.IsEmailConfirmed;
            buyer.User.IsActive = request.IsActive;
            buyer.User.EditDatetimeAt = DateTime.UtcNow;
            ThrowIfFailed(await _userManager.UpdateAsync(buyer.User));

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
                buyer.User.EditDatetimeAt = utcNow;
                ThrowIfFailed(await _userManager.UpdateAsync(buyer.User));
            }

            foreach (var address in buyer.Addresses.Where(address => !address.IsDeleted))
            {
                address.IsDeleted = true;
                address.DeleteDatetimeAt = utcNow;
            }

            await _context.SaveChangesAsync();
        }

        private static void ThrowIfFailed(IdentityResult result)
        {
            if (result.Succeeded)
            {
                return;
            }

            var message = string.Join(" ", result.Errors.Select(error => error.Description));
            throw new InvalidOperationException(message);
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
                IsEmailConfirmed = buyer.User?.EmailConfirmed ?? false,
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
                Gender.Male => "Mężczyzna",
                Gender.NonBinary => "Niebinarna",
                _ => "Nieznana"
            };
        }

        private static string GetIdentityDocumentTypeLabel(IdentityDocumentType identityDocumentType)
        {
            return identityDocumentType switch
            {
                IdentityDocumentType.NationalIdCard => "Dowód osobisty",
                IdentityDocumentType.Passport => "Paszport",
                IdentityDocumentType.ResidenceCard => "Karta pobytu",
                IdentityDocumentType.DrivingLicense => "Prawo jazdy",
                _ => "Inny"
            };
        }
    }
}
