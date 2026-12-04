using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Buyers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Buyers;

namespace Sklep.Infrastructure.Repositories;

public class BuyerRepository : BaseRepository, IBuyerRepository
{
    private readonly UserManager<User> _userManager;

    public BuyerRepository(SklepDbContext context, UserManager<User> userManager)
        : base(context)
    {
        _userManager = userManager;
    }

    public async Task<PagedResult<BuyerListItemDto>> GetBuyerListAsync(BuyerListQuery query)
    {
        query.Normalize();

        var filtered = ApplyBuyerListFilters(ProjectedBuyerRows(), query);
        var totalCount = await filtered.CountAsync();
        var pageRows = await ApplyBuyerListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .ToListAsync();

        var items = pageRows
            .Select(buyer => new BuyerListItemDto
            {
                Id = buyer.Id,
                UserId = buyer.UserId,
                UserName = buyer.UserName,
                Email = buyer.Email,
                IsEmailConfirmed = buyer.IsEmailConfirmed,
                IsActive = buyer.IsActive,
                FullName = BuildFullName(buyer.FirstName, buyer.MiddleName, buyer.LastName),
                City = buyer.City,
                OrderCount = buyer.OrderCount,
                TotalSpent = buyer.TotalSpent,
                Status = CalculateStatus(buyer.OrderCount, buyer.TotalSpent)
            })
            .ToList();

        return PagedResult<BuyerListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private IQueryable<BuyerListRow> ProjectedBuyerRows()
    {
        return Context.BuyerProfiles
            .AsNoTracking()
            .Where(buyer => buyer.User != null && !buyer.User.IsDeleted)
            .Select(buyer => new BuyerListRow
            {
                Id = buyer.Id,
                UserId = buyer.UserId,
                UserName = buyer.User == null ? string.Empty : buyer.User.UserName ?? string.Empty,
                Email = buyer.User == null ? buyer.ContactEmail : buyer.User.Email ?? buyer.ContactEmail,
                IsEmailConfirmed = buyer.User != null && buyer.User.EmailConfirmed,
                IsActive = buyer.User != null && buyer.User.IsActive,
                FirstName = buyer.FirstName,
                MiddleName = buyer.MiddleName,
                LastName = buyer.LastName,
                City = buyer.City,
                OrderCount = buyer.Orders.Count(order => !order.IsDeleted),
                TotalSpent = buyer.Orders
                    .Where(order => !order.IsDeleted)
                    .Sum(order => (decimal?)order.TotalAmount) ?? 0m
            });
    }

    private static IQueryable<BuyerListRow> ApplyBuyerListFilters(
        IQueryable<BuyerListRow> buyers,
        BuyerListQuery query)
    {
        if (string.Equals(query.Status, "VIP", StringComparison.OrdinalIgnoreCase))
        {
            buyers = buyers.Where(buyer => buyer.OrderCount >= 10 || buyer.TotalSpent >= 3000m);
        }
        else if (string.Equals(query.Status, "Aktywny", StringComparison.OrdinalIgnoreCase))
        {
            buyers = buyers.Where(buyer =>
                (buyer.OrderCount >= 2 || buyer.TotalSpent > 0m) &&
                buyer.OrderCount < 10 &&
                buyer.TotalSpent < 3000m);
        }
        else if (string.Equals(query.Status, "Nowy", StringComparison.OrdinalIgnoreCase))
        {
            buyers = buyers.Where(buyer => buyer.OrderCount < 2 && buyer.TotalSpent <= 0m);
        }

        if (!string.IsNullOrWhiteSpace(query.City))
        {
            var city = query.City.Trim();
            buyers = buyers.Where(buyer => buyer.City.Contains(city));
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return buyers;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return buyers.Where(buyer =>
                (buyer.FirstName.StartsWith(firstToken) && buyer.LastName.StartsWith(lastToken)) ||
                (buyer.FirstName.StartsWith(lastToken) && buyer.LastName.StartsWith(firstToken)) ||
                buyer.UserName.StartsWith(search) ||
                buyer.Email.Contains(search));
        }

        return buyers.Where(buyer =>
            buyer.LastName.StartsWith(search) ||
            buyer.FirstName.StartsWith(search) ||
            buyer.UserName.StartsWith(search) ||
            buyer.Email.Contains(search) ||
            buyer.City.StartsWith(search));
    }

    private static IQueryable<BuyerListRow> ApplyBuyerListSort(
        IQueryable<BuyerListRow> buyers,
        BuyerListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "fullname" => descending
                ? buyers.OrderByDescending(buyer => buyer.LastName).ThenByDescending(buyer => buyer.FirstName)
                : buyers.OrderBy(buyer => buyer.LastName).ThenBy(buyer => buyer.FirstName),
            "email" => descending
                ? buyers.OrderByDescending(buyer => buyer.Email)
                : buyers.OrderBy(buyer => buyer.Email),
            "city" => descending
                ? buyers.OrderByDescending(buyer => buyer.City)
                : buyers.OrderBy(buyer => buyer.City),
            "status" => descending
                ? buyers
                    .OrderByDescending(buyer => buyer.OrderCount >= 10 || buyer.TotalSpent >= 3000m)
                    .ThenByDescending(buyer => buyer.OrderCount >= 2 || buyer.TotalSpent > 0m)
                : buyers
                    .OrderBy(buyer => buyer.OrderCount >= 10 || buyer.TotalSpent >= 3000m)
                    .ThenBy(buyer => buyer.OrderCount >= 2 || buyer.TotalSpent > 0m),
            "ordercount" => descending
                ? buyers.OrderByDescending(buyer => buyer.OrderCount)
                : buyers.OrderBy(buyer => buyer.OrderCount),
            "totalspent" => descending
                ? buyers.OrderByDescending(buyer => buyer.TotalSpent)
                : buyers.OrderBy(buyer => buyer.TotalSpent),
            _ => descending
                ? buyers.OrderByDescending(buyer => buyer.Id)
                : buyers.OrderBy(buyer => buyer.Id)
        };
    }

    public async Task<PagedResult<BuyerPickerDto>> GetBuyerPickerItemsAsync(BuyerPickerListQuery query)
    {
        query.Normalize();

        var filtered = ApplyBuyerPickerFilters(
            Context.BuyerProfiles.AsNoTracking().Where(buyer => buyer.User != null && !buyer.User.IsDeleted),
            query);
        var totalCount = await filtered.CountAsync();
        var pageRows = await filtered
            .OrderBy(buyer => buyer.LastName)
            .ThenBy(buyer => buyer.FirstName)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(buyer => new
            {
                buyer.Id,
                Email = buyer.User == null ? buyer.ContactEmail : buyer.User.Email ?? buyer.ContactEmail,
                IsActive = buyer.User != null && buyer.User.IsActive,
                buyer.FirstName,
                buyer.MiddleName,
                buyer.LastName,
                buyer.ContactEmail,
                OrderCount = buyer.Orders.Count(order => !order.IsDeleted),
                TotalSpent = buyer.Orders
                    .Where(order => !order.IsDeleted)
                    .Sum(order => (decimal?)order.TotalAmount) ?? 0m
            })
            .ToListAsync();

        var items = pageRows
            .Select(buyer => new BuyerPickerDto
            {
                Id = buyer.Id,
                FullName = BuildFullName(buyer.FirstName, buyer.MiddleName, buyer.LastName),
                Email = buyer.Email,
                ContactEmail = buyer.ContactEmail,
                OrderCount = buyer.OrderCount,
                Status = CalculateStatus(buyer.OrderCount, buyer.TotalSpent),
                IsActive = buyer.IsActive
            })
            .ToList();

        return PagedResult<BuyerPickerDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<BuyerProfile> ApplyBuyerPickerFilters(
        IQueryable<BuyerProfile> buyers,
        BuyerPickerListQuery query)
    {
        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return buyers;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return buyers.Where(buyer =>
                (buyer.FirstName.StartsWith(firstToken) && buyer.LastName.StartsWith(lastToken)) ||
                (buyer.FirstName.StartsWith(lastToken) && buyer.LastName.StartsWith(firstToken)) ||
                (buyer.User != null && buyer.User.UserName != null && buyer.User.UserName.StartsWith(search)) ||
                (buyer.User != null && buyer.User.Email != null && buyer.User.Email.Contains(search)) ||
                buyer.ContactEmail.Contains(search));
        }

        return buyers.Where(buyer =>
            buyer.LastName.StartsWith(search) ||
            buyer.FirstName.StartsWith(search) ||
            (buyer.User != null && buyer.User.UserName != null && buyer.User.UserName.StartsWith(search)) ||
            (buyer.User != null && buyer.User.Email != null && buyer.User.Email.Contains(search)) ||
            buyer.ContactEmail.Contains(search) ||
            buyer.City.StartsWith(search));
    }

    public async Task<PagedResult<BuyerAccountPickerDto>> GetAvailableAccountsAsync(BuyerAccountListQuery query)
    {
        query.Normalize();

        var accounts = Context.Users
            .AsNoTracking()
            .GroupJoin(
                Context.BuyerProfiles.Where(profile => !profile.IsDeleted),
                user => user.Id,
                profile => profile.UserId,
                (user, profiles) => new { user, hasBuyerProfile = profiles.Any() })
            .Where(item => !item.hasBuyerProfile);

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length >= 3)
        {
            var normalizedLogin = search.ToUpperInvariant();
            accounts = accounts.Where(item =>
                (item.user.NormalizedUserName != null && item.user.NormalizedUserName.StartsWith(normalizedLogin)) ||
                (item.user.NormalizedEmail != null && item.user.NormalizedEmail.StartsWith(normalizedLogin)));
        }

        var totalCount = await accounts.CountAsync();
        var items = await accounts
            .OrderBy(item => item.user.UserName)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(item => new BuyerAccountPickerDto
            {
                Id = item.user.Id,
                UserName = item.user.UserName ?? string.Empty,
                Email = item.user.Email ?? string.Empty,
                IsEmailConfirmed = item.user.EmailConfirmed,
                IsActive = item.user.IsActive
            })
            .ToListAsync();

        return PagedResult<BuyerAccountPickerDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    public async Task<BuyerFormDto?> GetBuyerFormByIdAsync(int id)
    {
        var buyer = await Context.BuyerProfiles
            .AsNoTracking()
            .Where(item => item.Id == id && item.User != null && !item.User.IsDeleted)
            .Select(buyer => new
            {
                buyer.Id,
                buyer.UserId,
                UserName = buyer.User == null ? string.Empty : buyer.User.UserName ?? string.Empty,
                Email = buyer.User == null ? buyer.ContactEmail : buyer.User.Email ?? buyer.ContactEmail,
                IsEmailConfirmed = buyer.User != null && buyer.User.EmailConfirmed,
                IsActive = buyer.User != null && buyer.User.IsActive,
                buyer.FirstName,
                buyer.MiddleName,
                buyer.LastName,
                buyer.Pesel,
                buyer.Gender,
                buyer.BirthDate,
                buyer.ContactPhoneNumber,
                buyer.ContactEmail,
                buyer.IdentityDocumentType,
                buyer.IdentityDocumentNumber,
                buyer.Country,
                buyer.City,
                buyer.Street,
                buyer.HouseNumber,
                buyer.ApartmentNumber,
                buyer.PostalCode,
                buyer.PostOffice,
                buyer.InvoiceBuyerKind,
                buyer.CompanyName,
                buyer.Nip,
                OrderCount = buyer.Orders.Count(order => !order.IsDeleted),
                TotalSpent = buyer.Orders
                    .Where(order => !order.IsDeleted)
                    .Sum(order => (decimal?)order.TotalAmount) ?? 0m
            })
            .FirstOrDefaultAsync();

        if (buyer is null)
        {
            return null;
        }

        return new BuyerFormDto
        {
            Id = buyer.Id,
            UserId = buyer.UserId,
            UserName = buyer.UserName,
            Email = buyer.Email,
            IsEmailConfirmed = buyer.IsEmailConfirmed,
            IsActive = buyer.IsActive,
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
            InvoiceBuyerKind = (int)buyer.InvoiceBuyerKind,
            InvoiceBuyerKindLabel = GetInvoiceBuyerKindLabel(buyer.InvoiceBuyerKind),
            CompanyName = buyer.CompanyName,
            Nip = buyer.Nip,
            OrderCount = buyer.OrderCount,
            TotalSpent = buyer.TotalSpent,
            Status = CalculateStatus(buyer.OrderCount, buyer.TotalSpent)
        };
    }

    public async Task<BuyerFormDto> CreateBuyerAsync(CreateBuyerRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.UserId))
        {
            throw new InvalidOperationException("Wybierz konto użytkownika.");
        }

        var user = await Context.Users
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
            InvoiceBuyerKind = (InvoiceBuyerKind)request.InvoiceBuyerKind,
            CompanyName = request.CompanyName.Trim(),
            Nip = request.Nip.Trim()
        };

        Context.BuyerProfiles.Add(buyer);
        await Context.SaveChangesAsync();

        return await GetBuyerFormByIdAsync(buyer.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego kupujacego.");
    }

    public async Task<BuyerFormDto> CreateMyBuyerProfileAsync(string userId, CreateMyBuyerProfileRequest request)
    {
        var user = await Context.Users
            .Include(item => item.BuyerProfile)
            .Include(item => item.StudentProfile)
            .FirstOrDefaultAsync(item => item.Id == userId);

        if (user is null || user.IsDeleted)
        {
            throw new InvalidOperationException("Konto użytkownika nie istnieje.");
        }

        if (user.StudentProfile is not null && !user.StudentProfile.IsDeleted)
        {
            throw new InvalidOperationException("Student nie wymaga osobnego profilu kupującego.");
        }

        if (user.BuyerProfile is not null && !user.BuyerProfile.IsDeleted)
        {
            throw new InvalidOperationException("Profil kupującego został już uzupełniony.");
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
            InvoiceBuyerKind = (InvoiceBuyerKind)request.InvoiceBuyerKind,
            CompanyName = request.CompanyName.Trim(),
            Nip = request.Nip.Trim()
        };

        Context.BuyerProfiles.Add(buyer);
        await Context.SaveChangesAsync();

        return await GetBuyerFormByIdAsync(buyer.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać utworzonego profilu kupującego.");
    }

    public async Task<int> ResolveBuyerProfileIdForCheckoutAsync(string userId)
    {
        var user = await Context.Users
            .Include(item => item.BuyerProfile)
            .Include(item => item.StudentProfile)
            .FirstOrDefaultAsync(item => item.Id == userId);

        if (user is null || user.IsDeleted || !user.IsActive)
        {
            throw new InvalidOperationException("Konto użytkownika nie istnieje.");
        }

        if (user.BuyerProfile is not null && !user.BuyerProfile.IsDeleted)
        {
            return user.BuyerProfile.Id;
        }

        if (user.StudentProfile is not null && !user.StudentProfile.IsDeleted)
        {
            var buyerFromStudent = new BuyerProfile
            {
                UserId = user.Id,
                FirstName = user.StudentProfile.FirstName.Trim(),
                MiddleName = user.StudentProfile.MiddleName.Trim(),
                LastName = user.StudentProfile.LastName.Trim(),
                Pesel = user.StudentProfile.Pesel.Trim(),
                BirthDate = user.StudentProfile.BirthDate,
                ContactPhoneNumber = user.StudentProfile.ContactPhoneNumber.Trim(),
                ContactEmail = string.IsNullOrWhiteSpace(user.StudentProfile.ContactEmail)
                    ? (user.Email ?? string.Empty).Trim()
                    : user.StudentProfile.ContactEmail.Trim()
            };

            Context.BuyerProfiles.Add(buyerFromStudent);
            await Context.SaveChangesAsync();

            return buyerFromStudent.Id;
        }

        throw new InvalidOperationException("Uzupełnij profil kupującego przed złożeniem zamówienia.");
    }

    public async Task<BuyerFormDto?> UpdateBuyerAsync(UpdateBuyerRequest request)
    {
        var buyer = await Context.BuyerProfiles
            .Include(item => item.User)
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (buyer is null || buyer.User is null || buyer.User.IsDeleted)
        {
            return null;
        }

        buyer.User.UserName = request.UserName.Trim();
        buyer.User.Email = request.Email.Trim();
        buyer.User.EmailConfirmed = request.IsEmailConfirmed;
        buyer.User.IsActive = request.IsActive;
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
        buyer.InvoiceBuyerKind = (InvoiceBuyerKind)request.InvoiceBuyerKind;
        buyer.CompanyName = request.CompanyName.Trim();
        buyer.Nip = request.Nip.Trim();

        await Context.SaveChangesAsync();

        return await GetBuyerFormByIdAsync(buyer.Id);
    }

    public async Task DeleteBuyerAsync(int id)
    {
        var buyer = await Context.BuyerProfiles
            .Include(item => item.User)
            .Include(item => item.Orders)
            .Include(item => item.Addresses)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (buyer is null)
        {
            return;
        }

        if (buyer.Orders.Any(order => !order.IsDeleted))
        {
            throw new InvalidOperationException("Nie można usunąć kupującego, który posiada zamówienia.");
        }

        buyer.IsDeleted = true;

        if (buyer.User is not null && !buyer.User.IsDeleted)
        {
            buyer.User.IsDeleted = true;
            buyer.User.IsActive = false;
            ThrowIfFailed(await _userManager.UpdateAsync(buyer.User));
        }

        foreach (var address in buyer.Addresses.Where(address => !address.IsDeleted))
        {
            address.IsDeleted = true;
        }

        await Context.SaveChangesAsync();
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

    // private static BuyerDto MapBuyerDto(BuyerProfile buyer)
    // {
    //     var orderCount = buyer.Orders.Count;
    //     var totalSpent = buyer.Orders.Sum(order => order.TotalAmount);
    //
    //     return new BuyerDto
    //     {
    //         Id = buyer.Id,
    //         UserId = buyer.UserId,
    //         UserName = buyer.User?.UserName ?? string.Empty,
    //         Email = buyer.User?.Email ?? buyer.ContactEmail,
    //         IsEmailConfirmed = buyer.User?.EmailConfirmed ?? false,
    //         IsActive = buyer.User?.IsActive ?? false,
    //         FirstName = buyer.FirstName,
    //         MiddleName = buyer.MiddleName,
    //         LastName = buyer.LastName,
    //         FullName = BuildFullName(buyer.FirstName, buyer.MiddleName, buyer.LastName),
    //         Pesel = buyer.Pesel,
    //         Gender = (int)buyer.Gender,
    //         GenderLabel = GetGenderLabel(buyer.Gender),
    //         BirthDate = buyer.BirthDate,
    //         ContactPhoneNumber = buyer.ContactPhoneNumber,
    //         ContactEmail = buyer.ContactEmail,
    //         IdentityDocumentType = (int)buyer.IdentityDocumentType,
    //         IdentityDocumentTypeLabel = GetIdentityDocumentTypeLabel(buyer.IdentityDocumentType),
    //         IdentityDocumentNumber = buyer.IdentityDocumentNumber,
    //         Country = buyer.Country,
    //         City = buyer.City,
    //         Street = buyer.Street,
    //         HouseNumber = buyer.HouseNumber,
    //         ApartmentNumber = buyer.ApartmentNumber,
    //         PostalCode = buyer.PostalCode,
    //         PostOffice = buyer.PostOffice,
    //         OrderCount = orderCount,
    //         TotalSpent = totalSpent,
    //         Status = CalculateStatus(orderCount, totalSpent)
    //     };
    // }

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

    private static string GetInvoiceBuyerKindLabel(InvoiceBuyerKind kind)
    {
        return kind == InvoiceBuyerKind.Company ? "Firma" : "Osoba fizyczna";
    }

    private sealed class BuyerListRow
    {
        public int Id { get; set; }
        public string UserId { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public bool IsEmailConfirmed { get; set; }
        public bool IsActive { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string MiddleName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public int OrderCount { get; set; }
        public decimal TotalSpent { get; set; }
    }
}
