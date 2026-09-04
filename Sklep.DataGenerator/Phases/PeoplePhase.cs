using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Uzytkownicy i profile. Wszystkie konta dostaja ten sam hash hasla policzony raz -
/// 420 tysiecy wywolan PBKDF2 zajeloby kilkanascie minut samego CPU bez zadnej wartosci
/// dla testu wydajnosci bazy.
/// </summary>
internal static class PeoplePhase
{
    public const string StudentPassword = "Perf1234";

    public static void Run(GeneratorContext context)
    {
        context.Writer.Write(Users(context), "AspNetUsers");
        context.Writer.Write(UserRoles(context), "AspNetUserRoles");
        context.Writer.Write(Workers(context), "Workers");
        context.Writer.Write(Lecturers(context), "Lecturers");
        context.Writer.Write(WorkerPortalFunctions(context), "WorkerPortalFunctions");
        context.Writer.Write(StudentProfiles(context), "StudentProfiles");
        context.Writer.Write(BuyerProfiles(context), "BuyerProfiles");
        context.Writer.Write(Addresses(context), "Addresses");
    }

    private static IEnumerable<User> Users(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        for (var index = 1; index <= profile.TotalUsers; index++)
        {
            var (kind, localIndex) = Classify(profile, index);
            var email = $"perf{kind}{localIndex:D7}@perf.local";
            var userName = email;
            var created = fake.PastDate(context.YearsBack);

            yield return new User
            {
                Id = DataLayout.UserId(index),
                UserName = userName,
                NormalizedUserName = userName.ToUpperInvariant(),
                Email = email,
                NormalizedEmail = email.ToUpperInvariant(),
                EmailConfirmed = true,
                PasswordHash = context.SharedPasswordHash,
                SecurityStamp = $"perf-security-{index:D9}",
                ConcurrencyStamp = $"perf-concurrency-{index:D9}",
                PhoneNumber = fake.Phone(),
                PhoneNumberConfirmed = false,
                TwoFactorEnabled = false,
                LockoutEnd = null,
                LockoutEnabled = true,
                AccessFailedCount = 0,
                IsActive = !fake.Chance(0.04),
                // Czesc kont nigdy sie nie logowala - to realistyczne i wazne dla filtrow.
                LastLoginAt = fake.Chance(0.7) ? fake.PastDate(2) : null,
                CreateDatetimeAt = created,
                IsDeleted = false
            };
        }
    }

    private static IEnumerable<UserRole> UserRoles(GeneratorContext context)
    {
        var profile = context.Profile;
        var studentRoleId = context.RoleIdsByName[RoleNames.Student];
        var customerRoleId = context.RoleIdsByName[RoleNames.Customer];
        var employeeRoleId = context.RoleIdsByName[RoleNames.Employee];

        for (var index = 1; index <= profile.TotalUsers; index++)
        {
            var (kind, _) = Classify(profile, index);

            var roleId = kind switch
            {
                "student" => studentRoleId,
                "customer" => customerRoleId,
                _ => employeeRoleId
            };

            yield return new UserRole
            {
                UserId = DataLayout.UserId(index),
                RoleId = roleId
            };
        }
    }

    private static IEnumerable<Worker> Workers(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.Workers, index =>
        {
            var female = index % 2 == 0;
            var firstName = fake.FirstName(female);
            var lastName = fake.LastName(female);

            var entity = new Worker
            {
                Id = index,
                UserId = layout.WorkerUserId(index),
                InstitutionalEmail = $"perfworker{index:D7}@uczelnia.perf.local",
                FirstName = firstName,
                LastName = lastName,
                ContactEmail = $"perfworker{index:D7}@perf.local",
                ContactPhone = fake.Phone(),
                DepartmentId = context.DepartmentIds[(index - 1) % context.DepartmentIds.Count],
                JobPositionId = context.JobPositionIds[(index - 1) % context.JobPositionIds.Count],
                Status = index % 20 == 0 ? WorkerStatus.OnLeave : WorkerStatus.Active,
                EmployeeNumber = $"PRC-{index:D7}",
                Notes = fake.Text(0, 15)
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<Lecturer> Lecturers(GeneratorContext context)
    {
        var profile = context.Profile;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.Lecturers, index =>
        {
            var female = index % 2 == 0;

            var entity = new Lecturer
            {
                Id = index,
                // Indeks unikalny filtrowany na WorkerId - kazdy wykladowca to inny pracownik.
                WorkerId = index <= profile.Workers ? index : null,
                LecturerTitleId = (index - 1) % profile.LecturerTitles + 1,
                FirstName = fake.FirstName(female),
                LastName = fake.LastName(female),
                Email = $"perflecturer{index:D7}@perf.local",
                PhoneNumber = fake.Phone(),
                Biography = fake.Text(10, 80)
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<WorkerPortalFunction> WorkerPortalFunctions(GeneratorContext context)
    {
        var fake = context.Fake;
        var functions = context.PortalFunctionIds;
        var id = 0;

        for (var worker = 1; worker <= context.Profile.Workers; worker++)
        {
            if (worker % 3 != 0)
            {
                continue;
            }

            var entity = new WorkerPortalFunction
            {
                Id = ++id,
                WorkerId = worker,
                PortalFunctionId = functions[worker / 3 % functions.Count]
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            yield return entity;
        }
    }

    private static IEnumerable<StudentProfile> StudentProfiles(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.Students, index =>
        {
            var female = index % 2 == 0;
            var firstName = fake.FirstName(female);
            var lastName = fake.LastName(female);

            // Co dziesiaty student jest powiazany z osobnym kontem kupujacego w portalu.
            // Indeks jest unikalny, wiec kazde konto kupujacego moze wystapic tylko raz.
            var linkedCustomer = index % 10 == 0 ? index / 10 : 0;
            var hasLinkedCustomer = linkedCustomer >= 1 && linkedCustomer <= profile.Customers;

            var entity = new StudentProfile
            {
                Id = index,
                UserId = layout.StudentUserId(index),
                PortalCustomerUserId = hasLinkedCustomer ? layout.CustomerUserId(linkedCustomer) : null,
                StudentNumber = $"S-{index:D8}",
                FirstName = firstName,
                MiddleName = index % 5 == 0 ? fake.FirstName(female) : string.Empty,
                LastName = lastName,
                Pesel = fake.Pesel(),
                BirthDate = DateOnly.FromDateTime(fake.Now.AddYears(-fake.Next(19, 45)).AddDays(-fake.Next(0, 365))),
                ContactPhoneNumber = fake.Phone(),
                ContactEmail = $"perfstudent{index:D7}@perf.local",
                InstitutionalEmail = $"s{index:D8}@uczelnia.perf.local",
                InstitutionalAccountProvisioningStatus = index % 7 == 0
                    ? InstitutionalAccountProvisioningStatus.Provisioned
                    : InstitutionalAccountProvisioningStatus.NotRequired,
                StudyMode = index % 3 == 0 ? StudyMode.Online : StudyMode.Stationary,
                Status = StudentStatusFor(index),
                CurrentSemesterNumber = index % VolumeProfile.SemestersPerStudyPlan + 1,
                Notes = fake.Text(0, 20)
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static StudentStatus StudentStatusFor(int index) => (index % 20) switch
    {
        0 => StudentStatus.Graduated,
        1 => StudentStatus.Resigned,
        2 => StudentStatus.Suspended,
        3 => StudentStatus.Inactive,
        _ => StudentStatus.Active
    };

    private static IEnumerable<BuyerProfile> BuyerProfiles(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;

        return DictionaryPhase.Sequence(profile.Customers, index =>
        {
            var female = index % 2 == 0;
            var isCompany = index % 6 == 0;

            var entity = new BuyerProfile
            {
                Id = index,
                UserId = layout.CustomerUserId(index),
                FirstName = fake.FirstName(female),
                MiddleName = string.Empty,
                LastName = fake.LastName(female),
                Pesel = fake.Pesel(),
                Gender = female ? Gender.Female : Gender.Male,
                BirthDate = DateOnly.FromDateTime(fake.Now.AddYears(-fake.Next(20, 60))),
                ContactPhoneNumber = fake.Phone(),
                ContactEmail = $"perfcustomer{index:D7}@perf.local",
                IdentityDocumentType = IdentityDocumentType.NationalIdCard,
                IdentityDocumentNumber = $"ABC{index:D6}",
                Country = "Polska",
                City = fake.City(),
                Street = fake.Street(),
                HouseNumber = fake.Next(1, 200).ToString(),
                ApartmentNumber = index % 3 == 0 ? fake.Next(1, 50).ToString() : string.Empty,
                PostalCode = fake.PostalCode(),
                PostOffice = fake.City(),
                InvoiceBuyerKind = isCompany ? InvoiceBuyerKind.Company : InvoiceBuyerKind.Person,
                CompanyName = isCompany ? $"Firma Testowa {index} sp. z o.o." : string.Empty,
                Nip = isCompany ? fake.Nip() : string.Empty
            };
            fake.Stamp(entity, fake.PastDate(context.YearsBack));
            return entity;
        });
    }

    private static IEnumerable<Address> Addresses(GeneratorContext context)
    {
        var profile = context.Profile;
        var layout = context.Layout;
        var fake = context.Fake;
        var id = 0;

        for (var buyerProfile = 1; buyerProfile <= profile.Customers; buyerProfile++)
        {
            for (var slot = 0; slot < VolumeProfile.AddressesPerBuyerProfile; slot++)
            {
                var entity = new Address
                {
                    Id = ++id,
                    UserId = layout.CustomerUserId(buyerProfile),
                    BuyerProfileId = buyerProfile,
                    AddressType = slot == 0 ? AddressType.Residential : AddressType.Correspondence,
                    Country = "Polska",
                    City = fake.City(),
                    Street = fake.Street(),
                    HouseNumber = fake.Next(1, 200).ToString(),
                    ApartmentNumber = string.Empty,
                    PostalCode = fake.PostalCode(),
                    PostOffice = fake.City(),
                    IsPrimary = slot == 0
                };
                fake.Stamp(entity, fake.PastDate(context.YearsBack));
                yield return entity;
            }
        }
    }

    private static (string Kind, int LocalIndex) Classify(VolumeProfile profile, int userIndex)
    {
        if (userIndex <= profile.Students)
        {
            return ("student", userIndex);
        }

        if (userIndex <= profile.Students + profile.Customers)
        {
            return ("customer", userIndex - profile.Students);
        }

        return ("worker", userIndex - profile.Students - profile.Customers);
    }
}
