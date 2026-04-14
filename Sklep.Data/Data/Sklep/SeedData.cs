using System;
using System.Collections.Generic;
using System.Linq;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep
{
    public static class SeedData
    {
        public static void Initialize(SklepDbContext context)
        {
            if (context == null) throw new ArgumentNullException(nameof(context));

            Console.WriteLine("SeedData.Initialize: checking existing data...");

            var existing = new List<string>();
            if (context.Users.Any()) existing.Add("Users");
            if (context.BuyerProfiles.Any()) existing.Add("BuyerProfiles");
            if (context.Addresses.Any()) existing.Add("Addresses");
            if (context.Categories.Any()) existing.Add("Categories");
            if (context.Lecturers.Any()) existing.Add("Lecturers");
            if (context.Courses.Any()) existing.Add("Courses");
            if (context.Orders.Any()) existing.Add("Orders");
            if (context.OrderItems.Any()) existing.Add("OrderItems");
            if (context.Payments.Any()) existing.Add("Payments");
            if (context.Enrollments.Any()) existing.Add("Enrollments");

            if (existing.Any())
            {
                Console.WriteLine($"SeedData.Initialize: skipped - existing data found in: {string.Join(", ", existing)}");
                return;
            }

            var utcNow = DateTime.UtcNow;

            var categories = new List<Category>
            {
                new Category { Name = "Programming" },
                new Category { Name = "Design" },
                new Category { Name = "Marketing" },
                new Category { Name = "Business" },
                new Category { Name = "Data Science" },
                new Category { Name = "Cybersecurity" },
                new Category { Name = "DevOps" },
                new Category { Name = "Mobile" },
                new Category { Name = "AI" },
                new Category { Name = "Project Management" }
            };

            var lecturers = new List<Lecturer>
            {
                new Lecturer { FirstName = "Jan", LastName = "Kowalski" },
                new Lecturer { FirstName = "Anna", LastName = "Nowak" },
                new Lecturer { FirstName = "Piotr", LastName = "Zielinski" },
                new Lecturer { FirstName = "Katarzyna", LastName = "Wisniewska" },
                new Lecturer { FirstName = "Marek", LastName = "Wojcik" },
                new Lecturer { FirstName = "Alicja", LastName = "Kaminska" },
                new Lecturer { FirstName = "Tomasz", LastName = "Lewandowski" },
                new Lecturer { FirstName = "Magdalena", LastName = "Dabrowska" },
                new Lecturer { FirstName = "Pawel", LastName = "Szymanski" },
                new Lecturer { FirstName = "Ewa", LastName = "Kaczmarek" }
            };

            context.Categories.AddRange(categories);
            context.Lecturers.AddRange(lecturers);
            context.SaveChanges();

            var courses = new List<Course>
            {
                new Course
                {
                    Code = "PRG001",
                    Title = "C# dla poczatkujacych",
                    Description = "Podstawy programowania w C#.",
                    Price = 199.99m,
                    IsPromoted = true,
                    CategoryId = categories[0].Id,
                    LecturerId = lecturers[0].Id
                },
                new Course
                {
                    Code = "DSN001",
                    Title = "Wprowadzenie do UI/UX",
                    Description = "Podstawy projektowania interfejsow uzytkownika.",
                    Price = 149.99m,
                    IsPromoted = true,
                    CategoryId = categories[1].Id,
                    LecturerId = lecturers[1].Id
                },
                new Course
                {
                    Code = "MKT001",
                    Title = "Marketing internetowy od zera",
                    Description = "Kampanie online, SEO i analityka marketingowa.",
                    Price = 179.99m,
                    IsPromoted = true,
                    CategoryId = categories[2].Id,
                    LecturerId = lecturers[2].Id
                },
                new Course
                {
                    Code = "BUS001",
                    Title = "Podstawy analizy biznesowej",
                    Description = "Modelowanie procesow i analiza wymagan.",
                    Price = 229.99m,
                    IsPromoted = false,
                    CategoryId = categories[3].Id,
                    LecturerId = lecturers[3].Id
                },
                new Course
                {
                    Code = "DAT001",
                    Title = "SQL i analiza danych",
                    Description = "Praktyczna praca z relacyjnymi bazami danych.",
                    Price = 249.99m,
                    IsPromoted = false,
                    CategoryId = categories[4].Id,
                    LecturerId = lecturers[4].Id
                },
                new Course
                {
                    Code = "SEC001",
                    Title = "Bezpieczenstwo aplikacji webowych",
                    Description = "Najczestsze podatnosci i sposoby ich ograniczania.",
                    Price = 269.99m,
                    IsPromoted = true,
                    CategoryId = categories[5].Id,
                    LecturerId = lecturers[5].Id
                },
                new Course
                {
                    Code = "DVO001",
                    Title = "DevOps w praktyce",
                    Description = "CI/CD, konteneryzacja i automatyzacja wdrozen.",
                    Price = 289.99m,
                    IsPromoted = false,
                    CategoryId = categories[6].Id,
                    LecturerId = lecturers[6].Id
                },
                new Course
                {
                    Code = "MOB001",
                    Title = "Tworzenie aplikacji mobilnych",
                    Description = "Budowa i publikacja nowoczesnych aplikacji mobilnych.",
                    Price = 259.99m,
                    IsPromoted = false,
                    CategoryId = categories[7].Id,
                    LecturerId = lecturers[7].Id
                },
                new Course
                {
                    Code = "AI001",
                    Title = "AI dla developerow",
                    Description = "Praktyczne zastosowania modeli AI w produktach cyfrowych.",
                    Price = 319.99m,
                    IsPromoted = true,
                    CategoryId = categories[8].Id,
                    LecturerId = lecturers[8].Id
                },
                new Course
                {
                    Code = "PM001",
                    Title = "Zarzadzanie projektami IT",
                    Description = "Planowanie, ryzyka i dostarczanie wartosci w projektach.",
                    Price = 189.99m,
                    IsPromoted = false,
                    CategoryId = categories[9].Id,
                    LecturerId = lecturers[9].Id
                }
            };

            context.Courses.AddRange(courses);
            context.SaveChanges();

            var users = new List<User>
            {
                new User { UserName = "user01", Email = "user01@sklep.local", PasswordHash = "demo-password-hash-01", IsEmailConfirmed = true, LastLoginAt = utcNow.AddDays(-1) },
                new User { UserName = "user02", Email = "user02@sklep.local", PasswordHash = "demo-password-hash-02", IsEmailConfirmed = false, LastLoginAt = utcNow.AddDays(-2) },
                new User { UserName = "user03", Email = "user03@sklep.local", PasswordHash = "demo-password-hash-03", IsEmailConfirmed = true, LastLoginAt = utcNow.AddDays(-3) },
                new User { UserName = "user04", Email = "user04@sklep.local", PasswordHash = "demo-password-hash-04", IsEmailConfirmed = false, LastLoginAt = utcNow.AddDays(-4) },
                new User { UserName = "user05", Email = "user05@sklep.local", PasswordHash = "demo-password-hash-05", IsEmailConfirmed = true, LastLoginAt = utcNow.AddDays(-5) },
                new User { UserName = "user06", Email = "user06@sklep.local", PasswordHash = "demo-password-hash-06", IsEmailConfirmed = false, LastLoginAt = utcNow.AddDays(-6) },
                new User { UserName = "user07", Email = "user07@sklep.local", PasswordHash = "demo-password-hash-07", IsEmailConfirmed = true, LastLoginAt = utcNow.AddDays(-7) },
                new User { UserName = "user08", Email = "user08@sklep.local", PasswordHash = "demo-password-hash-08", IsEmailConfirmed = false, LastLoginAt = utcNow.AddDays(-8) },
                new User { UserName = "user09", Email = "user09@sklep.local", PasswordHash = "demo-password-hash-09", IsEmailConfirmed = true, LastLoginAt = utcNow.AddDays(-9) },
                new User { UserName = "user10", Email = "user10@sklep.local", PasswordHash = "demo-password-hash-10", IsEmailConfirmed = false, LastLoginAt = utcNow.AddDays(-10) }
            };

            context.Users.AddRange(users);
            context.SaveChanges();

            var buyerProfiles = new List<BuyerProfile>
            {
                new BuyerProfile { UserId = users[0].Id, FirstName = "Anna", MiddleName = "Maria", LastName = "Kowalska", Pesel = "92030112340", Gender = Gender.Female, BirthDate = new DateOnly(1988, 1, 1), ContactPhoneNumber = "+48 600 100 000", ContactEmail = users[0].Email, IdentityDocumentType = IdentityDocumentType.NationalIdCard, IdentityDocumentNumber = "DOC000001", Country = "Polska", City = "Warszawa", Street = "Akademicka", HouseNumber = "10", ApartmentNumber = "1", PostalCode = "00-120", PostOffice = "Warszawa" },
                new BuyerProfile { UserId = users[1].Id, FirstName = "Piotr", MiddleName = "Jan", LastName = "Nowak", Pesel = "92030212341", Gender = Gender.Male, BirthDate = new DateOnly(1989, 2, 2), ContactPhoneNumber = "+48 600 101 001", ContactEmail = users[1].Email, IdentityDocumentType = IdentityDocumentType.Passport, IdentityDocumentNumber = "DOC000002", Country = "Polska", City = "Krakow", Street = "Polna", HouseNumber = "11", ApartmentNumber = string.Empty, PostalCode = "30-302", PostOffice = "Krakow" },
                new BuyerProfile { UserId = users[2].Id, FirstName = "Katarzyna", MiddleName = "Ewa", LastName = "Wisniewska", Pesel = "92030312342", Gender = Gender.Female, BirthDate = new DateOnly(1990, 3, 3), ContactPhoneNumber = "+48 600 102 002", ContactEmail = users[2].Email, IdentityDocumentType = IdentityDocumentType.DrivingLicense, IdentityDocumentNumber = "DOC000003", Country = "Polska", City = "Wroclaw", Street = "Kwiatowa", HouseNumber = "12", ApartmentNumber = string.Empty, PostalCode = "50-110", PostOffice = "Wroclaw" },
                new BuyerProfile { UserId = users[3].Id, FirstName = "Marek", MiddleName = "Andrzej", LastName = "Wojcik", Pesel = "92030412343", Gender = Gender.Male, BirthDate = new DateOnly(1991, 4, 4), ContactPhoneNumber = "+48 600 103 003", ContactEmail = users[3].Email, IdentityDocumentType = IdentityDocumentType.ResidenceCard, IdentityDocumentNumber = "DOC000004", Country = "Polska", City = "Poznan", Street = "Lipowa", HouseNumber = "13", ApartmentNumber = "4", PostalCode = "60-101", PostOffice = "Poznan" },
                new BuyerProfile { UserId = users[4].Id, FirstName = "Alicja", MiddleName = "Karolina", LastName = "Kaminska", Pesel = "92030512344", Gender = Gender.Female, BirthDate = new DateOnly(1992, 5, 5), ContactPhoneNumber = "+48 600 104 004", ContactEmail = users[4].Email, IdentityDocumentType = IdentityDocumentType.NationalIdCard, IdentityDocumentNumber = "DOC000005", Country = "Polska", City = "Gdansk", Street = "Szkolna", HouseNumber = "14", ApartmentNumber = string.Empty, PostalCode = "80-210", PostOffice = "Gdansk" },
                new BuyerProfile { UserId = users[5].Id, FirstName = "Tomasz", MiddleName = "Pawel", LastName = "Lewandowski", Pesel = "92030612345", Gender = Gender.Male, BirthDate = new DateOnly(1993, 6, 6), ContactPhoneNumber = "+48 600 105 005", ContactEmail = users[5].Email, IdentityDocumentType = IdentityDocumentType.Passport, IdentityDocumentNumber = "DOC000006", Country = "Polska", City = "Lodz", Street = "Dworcowa", HouseNumber = "15", ApartmentNumber = string.Empty, PostalCode = "90-215", PostOffice = "Lodz" },
                new BuyerProfile { UserId = users[6].Id, FirstName = "Magdalena", MiddleName = "Elzbieta", LastName = "Dabrowska", Pesel = "92030712346", Gender = Gender.Female, BirthDate = new DateOnly(1994, 7, 7), ContactPhoneNumber = "+48 600 106 006", ContactEmail = users[6].Email, IdentityDocumentType = IdentityDocumentType.Other, IdentityDocumentNumber = "DOC000007", Country = "Polska", City = "Katowice", Street = "Kolejowa", HouseNumber = "16", ApartmentNumber = "7", PostalCode = "40-098", PostOffice = "Katowice" },
                new BuyerProfile { UserId = users[7].Id, FirstName = "Pawel", MiddleName = "Adam", LastName = "Szymanski", Pesel = "92030812347", Gender = Gender.Male, BirthDate = new DateOnly(1995, 8, 8), ContactPhoneNumber = "+48 600 107 007", ContactEmail = users[7].Email, IdentityDocumentType = IdentityDocumentType.NationalIdCard, IdentityDocumentNumber = "DOC000008", Country = "Polska", City = "Lublin", Street = "Sloneczna", HouseNumber = "17", ApartmentNumber = string.Empty, PostalCode = "20-400", PostOffice = "Lublin" },
                new BuyerProfile { UserId = users[8].Id, FirstName = "Ewa", MiddleName = "Zofia", LastName = "Kaczmarek", Pesel = "92030912348", Gender = Gender.Female, BirthDate = new DateOnly(1996, 9, 9), ContactPhoneNumber = "+48 600 108 008", ContactEmail = users[8].Email, IdentityDocumentType = IdentityDocumentType.DrivingLicense, IdentityDocumentNumber = "DOC000009", Country = "Polska", City = "Szczecin", Street = "Lesna", HouseNumber = "18", ApartmentNumber = string.Empty, PostalCode = "70-220", PostOffice = "Szczecin" },
                new BuyerProfile { UserId = users[9].Id, FirstName = "Michal", MiddleName = "Lukasz", LastName = "Zielinski", Pesel = "92031012349", Gender = Gender.Male, BirthDate = new DateOnly(1997, 10, 10), ContactPhoneNumber = "+48 600 109 009", ContactEmail = users[9].Email, IdentityDocumentType = IdentityDocumentType.Passport, IdentityDocumentNumber = "DOC000010", Country = "Polska", City = "Bialystok", Street = "Jasna", HouseNumber = "19", ApartmentNumber = "10", PostalCode = "15-001", PostOffice = "Bialystok" }
            };

            context.BuyerProfiles.AddRange(buyerProfiles);
            context.SaveChanges();

            var addresses = new List<Address>
            {
                new Address { UserId = users[0].Id, BuyerProfileId = buyerProfiles[0].Id, AddressType = AddressType.Residential, Country = buyerProfiles[0].Country, City = buyerProfiles[0].City, Street = buyerProfiles[0].Street, HouseNumber = buyerProfiles[0].HouseNumber, ApartmentNumber = buyerProfiles[0].ApartmentNumber, PostalCode = buyerProfiles[0].PostalCode, PostOffice = buyerProfiles[0].PostOffice, IsPrimary = true },
                new Address { UserId = users[1].Id, BuyerProfileId = buyerProfiles[1].Id, AddressType = AddressType.Billing, Country = buyerProfiles[1].Country, City = buyerProfiles[1].City, Street = buyerProfiles[1].Street, HouseNumber = buyerProfiles[1].HouseNumber, ApartmentNumber = buyerProfiles[1].ApartmentNumber, PostalCode = buyerProfiles[1].PostalCode, PostOffice = buyerProfiles[1].PostOffice, IsPrimary = true },
                new Address { UserId = users[2].Id, BuyerProfileId = buyerProfiles[2].Id, AddressType = AddressType.Residential, Country = buyerProfiles[2].Country, City = buyerProfiles[2].City, Street = buyerProfiles[2].Street, HouseNumber = buyerProfiles[2].HouseNumber, ApartmentNumber = buyerProfiles[2].ApartmentNumber, PostalCode = buyerProfiles[2].PostalCode, PostOffice = buyerProfiles[2].PostOffice, IsPrimary = true },
                new Address { UserId = users[3].Id, BuyerProfileId = buyerProfiles[3].Id, AddressType = AddressType.Billing, Country = buyerProfiles[3].Country, City = buyerProfiles[3].City, Street = buyerProfiles[3].Street, HouseNumber = buyerProfiles[3].HouseNumber, ApartmentNumber = buyerProfiles[3].ApartmentNumber, PostalCode = buyerProfiles[3].PostalCode, PostOffice = buyerProfiles[3].PostOffice, IsPrimary = true },
                new Address { UserId = users[4].Id, BuyerProfileId = buyerProfiles[4].Id, AddressType = AddressType.Residential, Country = buyerProfiles[4].Country, City = buyerProfiles[4].City, Street = buyerProfiles[4].Street, HouseNumber = buyerProfiles[4].HouseNumber, ApartmentNumber = buyerProfiles[4].ApartmentNumber, PostalCode = buyerProfiles[4].PostalCode, PostOffice = buyerProfiles[4].PostOffice, IsPrimary = true },
                new Address { UserId = users[5].Id, BuyerProfileId = buyerProfiles[5].Id, AddressType = AddressType.Billing, Country = buyerProfiles[5].Country, City = buyerProfiles[5].City, Street = buyerProfiles[5].Street, HouseNumber = buyerProfiles[5].HouseNumber, ApartmentNumber = buyerProfiles[5].ApartmentNumber, PostalCode = buyerProfiles[5].PostalCode, PostOffice = buyerProfiles[5].PostOffice, IsPrimary = true },
                new Address { UserId = users[6].Id, BuyerProfileId = buyerProfiles[6].Id, AddressType = AddressType.Residential, Country = buyerProfiles[6].Country, City = buyerProfiles[6].City, Street = buyerProfiles[6].Street, HouseNumber = buyerProfiles[6].HouseNumber, ApartmentNumber = buyerProfiles[6].ApartmentNumber, PostalCode = buyerProfiles[6].PostalCode, PostOffice = buyerProfiles[6].PostOffice, IsPrimary = true },
                new Address { UserId = users[7].Id, BuyerProfileId = buyerProfiles[7].Id, AddressType = AddressType.Billing, Country = buyerProfiles[7].Country, City = buyerProfiles[7].City, Street = buyerProfiles[7].Street, HouseNumber = buyerProfiles[7].HouseNumber, ApartmentNumber = buyerProfiles[7].ApartmentNumber, PostalCode = buyerProfiles[7].PostalCode, PostOffice = buyerProfiles[7].PostOffice, IsPrimary = true },
                new Address { UserId = users[8].Id, BuyerProfileId = buyerProfiles[8].Id, AddressType = AddressType.Residential, Country = buyerProfiles[8].Country, City = buyerProfiles[8].City, Street = buyerProfiles[8].Street, HouseNumber = buyerProfiles[8].HouseNumber, ApartmentNumber = buyerProfiles[8].ApartmentNumber, PostalCode = buyerProfiles[8].PostalCode, PostOffice = buyerProfiles[8].PostOffice, IsPrimary = true },
                new Address { UserId = users[9].Id, BuyerProfileId = buyerProfiles[9].Id, AddressType = AddressType.Billing, Country = buyerProfiles[9].Country, City = buyerProfiles[9].City, Street = buyerProfiles[9].Street, HouseNumber = buyerProfiles[9].HouseNumber, ApartmentNumber = buyerProfiles[9].ApartmentNumber, PostalCode = buyerProfiles[9].PostalCode, PostOffice = buyerProfiles[9].PostOffice, IsPrimary = true }
            };

            context.Addresses.AddRange(addresses);
            context.SaveChanges();

            var orders = new List<Order>
            {
                new Order { OrderNumber = "ORD-2026-0001", UserId = users[0].Id, BuyerProfileId = buyerProfiles[0].Id, Status = OrderStatus.Completed, Currency = "PLN", SubtotalAmount = courses[0].Price, DiscountAmount = 20.00m, TotalAmount = courses[0].Price - 20.00m, OrderedAt = utcNow.AddDays(-10), PaidAt = utcNow.AddDays(-10).AddMinutes(15) },
                new Order { OrderNumber = "ORD-2026-0002", UserId = users[1].Id, BuyerProfileId = buyerProfiles[1].Id, Status = OrderStatus.Paid, Currency = "PLN", SubtotalAmount = courses[1].Price, DiscountAmount = 10.00m, TotalAmount = courses[1].Price - 10.00m, OrderedAt = utcNow.AddDays(-9).AddHours(1), PaidAt = utcNow.AddDays(-9).AddHours(1).AddMinutes(15) },
                new Order { OrderNumber = "ORD-2026-0003", UserId = users[2].Id, BuyerProfileId = buyerProfiles[2].Id, Status = OrderStatus.PendingPayment, Currency = "PLN", SubtotalAmount = courses[2].Price, DiscountAmount = 0.00m, TotalAmount = courses[2].Price, OrderedAt = utcNow.AddDays(-8).AddHours(2), PaidAt = null },
                new Order { OrderNumber = "ORD-2026-0004", UserId = users[3].Id, BuyerProfileId = buyerProfiles[3].Id, Status = OrderStatus.Refunded, Currency = "PLN", SubtotalAmount = courses[3].Price, DiscountAmount = 20.00m, TotalAmount = courses[3].Price - 20.00m, OrderedAt = utcNow.AddDays(-7).AddHours(3), PaidAt = utcNow.AddDays(-7).AddHours(3).AddMinutes(15) },
                new Order { OrderNumber = "ORD-2026-0005", UserId = users[4].Id, BuyerProfileId = buyerProfiles[4].Id, Status = OrderStatus.Completed, Currency = "PLN", SubtotalAmount = courses[4].Price, DiscountAmount = 10.00m, TotalAmount = courses[4].Price - 10.00m, OrderedAt = utcNow.AddDays(-6).AddHours(4), PaidAt = utcNow.AddDays(-6).AddHours(4).AddMinutes(15) },
                new Order { OrderNumber = "ORD-2026-0006", UserId = users[5].Id, BuyerProfileId = buyerProfiles[5].Id, Status = OrderStatus.Paid, Currency = "PLN", SubtotalAmount = courses[5].Price, DiscountAmount = 0.00m, TotalAmount = courses[5].Price, OrderedAt = utcNow.AddDays(-5).AddHours(5), PaidAt = utcNow.AddDays(-5).AddHours(5).AddMinutes(15) },
                new Order { OrderNumber = "ORD-2026-0007", UserId = users[6].Id, BuyerProfileId = buyerProfiles[6].Id, Status = OrderStatus.PendingPayment, Currency = "PLN", SubtotalAmount = courses[6].Price, DiscountAmount = 20.00m, TotalAmount = courses[6].Price - 20.00m, OrderedAt = utcNow.AddDays(-4).AddHours(6), PaidAt = null },
                new Order { OrderNumber = "ORD-2026-0008", UserId = users[7].Id, BuyerProfileId = buyerProfiles[7].Id, Status = OrderStatus.Refunded, Currency = "PLN", SubtotalAmount = courses[7].Price, DiscountAmount = 10.00m, TotalAmount = courses[7].Price - 10.00m, OrderedAt = utcNow.AddDays(-3).AddHours(7), PaidAt = utcNow.AddDays(-3).AddHours(7).AddMinutes(15) },
                new Order { OrderNumber = "ORD-2026-0009", UserId = users[8].Id, BuyerProfileId = buyerProfiles[8].Id, Status = OrderStatus.Completed, Currency = "PLN", SubtotalAmount = courses[8].Price, DiscountAmount = 0.00m, TotalAmount = courses[8].Price, OrderedAt = utcNow.AddDays(-2).AddHours(8), PaidAt = utcNow.AddDays(-2).AddHours(8).AddMinutes(15) },
                new Order { OrderNumber = "ORD-2026-0010", UserId = users[9].Id, BuyerProfileId = buyerProfiles[9].Id, Status = OrderStatus.Paid, Currency = "PLN", SubtotalAmount = courses[9].Price, DiscountAmount = 20.00m, TotalAmount = courses[9].Price - 20.00m, OrderedAt = utcNow.AddDays(-1).AddHours(9), PaidAt = utcNow.AddDays(-1).AddHours(9).AddMinutes(15) }
            };

            context.Orders.AddRange(orders);
            context.SaveChanges();

            var orderItems = new List<OrderItem>
            {
                new OrderItem { OrderId = orders[0].Id, CourseId = courses[0].Id, Quantity = 1, UnitPrice = courses[0].Price, LineTotal = courses[0].Price, CourseCodeSnapshot = courses[0].Code, CourseTitleSnapshot = courses[0].Title },
                new OrderItem { OrderId = orders[1].Id, CourseId = courses[1].Id, Quantity = 1, UnitPrice = courses[1].Price, LineTotal = courses[1].Price, CourseCodeSnapshot = courses[1].Code, CourseTitleSnapshot = courses[1].Title },
                new OrderItem { OrderId = orders[2].Id, CourseId = courses[2].Id, Quantity = 1, UnitPrice = courses[2].Price, LineTotal = courses[2].Price, CourseCodeSnapshot = courses[2].Code, CourseTitleSnapshot = courses[2].Title },
                new OrderItem { OrderId = orders[3].Id, CourseId = courses[3].Id, Quantity = 1, UnitPrice = courses[3].Price, LineTotal = courses[3].Price, CourseCodeSnapshot = courses[3].Code, CourseTitleSnapshot = courses[3].Title },
                new OrderItem { OrderId = orders[4].Id, CourseId = courses[4].Id, Quantity = 1, UnitPrice = courses[4].Price, LineTotal = courses[4].Price, CourseCodeSnapshot = courses[4].Code, CourseTitleSnapshot = courses[4].Title },
                new OrderItem { OrderId = orders[5].Id, CourseId = courses[5].Id, Quantity = 1, UnitPrice = courses[5].Price, LineTotal = courses[5].Price, CourseCodeSnapshot = courses[5].Code, CourseTitleSnapshot = courses[5].Title },
                new OrderItem { OrderId = orders[6].Id, CourseId = courses[6].Id, Quantity = 1, UnitPrice = courses[6].Price, LineTotal = courses[6].Price, CourseCodeSnapshot = courses[6].Code, CourseTitleSnapshot = courses[6].Title },
                new OrderItem { OrderId = orders[7].Id, CourseId = courses[7].Id, Quantity = 1, UnitPrice = courses[7].Price, LineTotal = courses[7].Price, CourseCodeSnapshot = courses[7].Code, CourseTitleSnapshot = courses[7].Title },
                new OrderItem { OrderId = orders[8].Id, CourseId = courses[8].Id, Quantity = 1, UnitPrice = courses[8].Price, LineTotal = courses[8].Price, CourseCodeSnapshot = courses[8].Code, CourseTitleSnapshot = courses[8].Title },
                new OrderItem { OrderId = orders[9].Id, CourseId = courses[9].Id, Quantity = 1, UnitPrice = courses[9].Price, LineTotal = courses[9].Price, CourseCodeSnapshot = courses[9].Code, CourseTitleSnapshot = courses[9].Title }
            };

            context.OrderItems.AddRange(orderItems);
            context.SaveChanges();

            var payments = new List<Payment>
            {
                new Payment { OrderId = orders[0].Id, Provider = "Przelewy24", ProviderPaymentId = "PAY-0001", TransactionReference = "TRX-0001", Amount = orders[0].TotalAmount, Currency = orders[0].Currency, Status = PaymentStatus.Succeeded, PaidAt = orders[0].PaidAt },
                new Payment { OrderId = orders[1].Id, Provider = "PayU", ProviderPaymentId = "PAY-0002", TransactionReference = "TRX-0002", Amount = orders[1].TotalAmount, Currency = orders[1].Currency, Status = PaymentStatus.Succeeded, PaidAt = orders[1].PaidAt },
                new Payment { OrderId = orders[2].Id, Provider = "Przelewy24", ProviderPaymentId = "PAY-0003", TransactionReference = "TRX-0003", Amount = orders[2].TotalAmount, Currency = orders[2].Currency, Status = PaymentStatus.Pending, PaidAt = orders[2].PaidAt },
                new Payment { OrderId = orders[3].Id, Provider = "PayU", ProviderPaymentId = "PAY-0004", TransactionReference = "TRX-0004", Amount = orders[3].TotalAmount, Currency = orders[3].Currency, Status = PaymentStatus.Refunded, PaidAt = orders[3].PaidAt },
                new Payment { OrderId = orders[4].Id, Provider = "Przelewy24", ProviderPaymentId = "PAY-0005", TransactionReference = "TRX-0005", Amount = orders[4].TotalAmount, Currency = orders[4].Currency, Status = PaymentStatus.Succeeded, PaidAt = orders[4].PaidAt },
                new Payment { OrderId = orders[5].Id, Provider = "PayU", ProviderPaymentId = "PAY-0006", TransactionReference = "TRX-0006", Amount = orders[5].TotalAmount, Currency = orders[5].Currency, Status = PaymentStatus.Succeeded, PaidAt = orders[5].PaidAt },
                new Payment { OrderId = orders[6].Id, Provider = "Przelewy24", ProviderPaymentId = "PAY-0007", TransactionReference = "TRX-0007", Amount = orders[6].TotalAmount, Currency = orders[6].Currency, Status = PaymentStatus.Pending, PaidAt = orders[6].PaidAt },
                new Payment { OrderId = orders[7].Id, Provider = "PayU", ProviderPaymentId = "PAY-0008", TransactionReference = "TRX-0008", Amount = orders[7].TotalAmount, Currency = orders[7].Currency, Status = PaymentStatus.Refunded, PaidAt = orders[7].PaidAt },
                new Payment { OrderId = orders[8].Id, Provider = "Przelewy24", ProviderPaymentId = "PAY-0009", TransactionReference = "TRX-0009", Amount = orders[8].TotalAmount, Currency = orders[8].Currency, Status = PaymentStatus.Succeeded, PaidAt = orders[8].PaidAt },
                new Payment { OrderId = orders[9].Id, Provider = "PayU", ProviderPaymentId = "PAY-0010", TransactionReference = "TRX-0010", Amount = orders[9].TotalAmount, Currency = orders[9].Currency, Status = PaymentStatus.Succeeded, PaidAt = orders[9].PaidAt }
            };

            context.Payments.AddRange(payments);
            context.SaveChanges();

            var enrollments = new List<Enrollment>
            {
                new Enrollment { UserId = users[0].Id, CourseId = orderItems[0].CourseId, OrderItemId = orderItems[0].Id, Status = EnrollmentStatus.Completed, ProgressPercentage = 100.00m, ActivatedAt = orders[0].OrderedAt.AddHours(2), CompletedAt = orders[0].OrderedAt.AddDays(21), ExpiresAt = null },
                new Enrollment { UserId = users[1].Id, CourseId = orderItems[1].CourseId, OrderItemId = orderItems[1].Id, Status = EnrollmentStatus.Active, ProgressPercentage = 21.25m, ActivatedAt = orders[1].OrderedAt.AddHours(2), CompletedAt = null, ExpiresAt = null },
                new Enrollment { UserId = users[2].Id, CourseId = orderItems[2].CourseId, OrderItemId = orderItems[2].Id, Status = EnrollmentStatus.Blocked, ProgressPercentage = 30.00m, ActivatedAt = orders[2].OrderedAt.AddHours(2), CompletedAt = null, ExpiresAt = null },
                new Enrollment { UserId = users[3].Id, CourseId = orderItems[3].CourseId, OrderItemId = orderItems[3].Id, Status = EnrollmentStatus.Expired, ProgressPercentage = 38.75m, ActivatedAt = orders[3].OrderedAt.AddHours(2), CompletedAt = null, ExpiresAt = orders[3].OrderedAt.AddMonths(6) },
                new Enrollment { UserId = users[4].Id, CourseId = orderItems[4].CourseId, OrderItemId = orderItems[4].Id, Status = EnrollmentStatus.Completed, ProgressPercentage = 100.00m, ActivatedAt = orders[4].OrderedAt.AddHours(2), CompletedAt = orders[4].OrderedAt.AddDays(21), ExpiresAt = null },
                new Enrollment { UserId = users[5].Id, CourseId = orderItems[5].CourseId, OrderItemId = orderItems[5].Id, Status = EnrollmentStatus.Active, ProgressPercentage = 56.25m, ActivatedAt = orders[5].OrderedAt.AddHours(2), CompletedAt = null, ExpiresAt = null },
                new Enrollment { UserId = users[6].Id, CourseId = orderItems[6].CourseId, OrderItemId = orderItems[6].Id, Status = EnrollmentStatus.Blocked, ProgressPercentage = 65.00m, ActivatedAt = orders[6].OrderedAt.AddHours(2), CompletedAt = null, ExpiresAt = null },
                new Enrollment { UserId = users[7].Id, CourseId = orderItems[7].CourseId, OrderItemId = orderItems[7].Id, Status = EnrollmentStatus.Expired, ProgressPercentage = 73.75m, ActivatedAt = orders[7].OrderedAt.AddHours(2), CompletedAt = null, ExpiresAt = orders[7].OrderedAt.AddMonths(6) },
                new Enrollment { UserId = users[8].Id, CourseId = orderItems[8].CourseId, OrderItemId = orderItems[8].Id, Status = EnrollmentStatus.Completed, ProgressPercentage = 100.00m, ActivatedAt = orders[8].OrderedAt.AddHours(2), CompletedAt = orders[8].OrderedAt.AddDays(21), ExpiresAt = null },
                new Enrollment { UserId = users[9].Id, CourseId = orderItems[9].CourseId, OrderItemId = orderItems[9].Id, Status = EnrollmentStatus.Active, ProgressPercentage = 91.25m, ActivatedAt = orders[9].OrderedAt.AddHours(2), CompletedAt = null, ExpiresAt = null }
            };

            context.Enrollments.AddRange(enrollments);
            context.SaveChanges();
        }
    }
}
