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

            if (context.Users.Any() ||
                context.BuyerProfiles.Any() ||
                context.Addresses.Any() ||
                context.Categories.Any() ||
                context.Lecturers.Any() ||
                context.Courses.Any() ||
                context.Orders.Any() ||
                context.OrderItems.Any() ||
                context.Payments.Any() ||
                context.Enrollments.Any())
            {
                return;
            }

            var categories = new List<Category>
            {
                new Category { Name = "Programming" },
                new Category { Name = "Design" },
                new Category { Name = "Marketing" }
            };

            var lecturers = new List<Lecturer>
            {
                new Lecturer { FirstName = "Jan", LastName = "Kowalski" },
                new Lecturer { FirstName = "Anna", LastName = "Nowak" }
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
                    CategoryId = categories[0].Id,
                    LecturerId = lecturers[0].Id
                },
                new Course
                {
                    Code = "DSN001",
                    Title = "Wprowadzenie do UI/UX",
                    Description = "Podstawy projektowania interfejsow uzytkownika.",
                    Price = 149.99m,
                    CategoryId = categories[1].Id,
                    LecturerId = lecturers[1].Id
                }
            };

            context.Courses.AddRange(courses);
            context.SaveChanges();

            var user = new User
            {
                UserName = "anna.kowalska",
                Email = "anna.kowalska@sklep.local",
                PasswordHash = "demo-password-hash",
                IsEmailConfirmed = true,
                LastLoginAt = DateTime.UtcNow
            };

            context.Users.Add(user);
            context.SaveChanges();

            var buyerProfile = new BuyerProfile
            {
                UserId = user.Id,
                FirstName = "Anna",
                MiddleName = "Maria",
                LastName = "Kowalska",
                Pesel = "92030512345",
                Gender = Gender.Female,
                BirthDate = new DateOnly(1992, 3, 5),
                ContactPhoneNumber = "+48 600 123 456",
                ContactEmail = "anna.kowalska@sklep.local",
                IdentityDocumentType = IdentityDocumentType.NationalIdCard,
                IdentityDocumentNumber = "ABC123456",
                Country = "Polska",
                City = "Warszawa",
                Street = "Akademicka",
                HouseNumber = "15A",
                ApartmentNumber = "12",
                PostalCode = "00-120",
                PostOffice = "Warszawa"
            };

            context.BuyerProfiles.Add(buyerProfile);
            context.SaveChanges();

            var addresses = new List<Address>
            {
                new Address
                {
                    UserId = user.Id,
                    BuyerProfileId = buyerProfile.Id,
                    AddressType = AddressType.Residential,
                    Country = buyerProfile.Country,
                    City = buyerProfile.City,
                    Street = buyerProfile.Street,
                    HouseNumber = buyerProfile.HouseNumber,
                    ApartmentNumber = buyerProfile.ApartmentNumber,
                    PostalCode = buyerProfile.PostalCode,
                    PostOffice = buyerProfile.PostOffice,
                    IsPrimary = true
                },
                new Address
                {
                    UserId = user.Id,
                    BuyerProfileId = buyerProfile.Id,
                    AddressType = AddressType.Billing,
                    Country = "Polska",
                    City = "Warszawa",
                    Street = "Fakturowa",
                    HouseNumber = "10",
                    ApartmentNumber = string.Empty,
                    PostalCode = "00-121",
                    PostOffice = "Warszawa",
                    IsPrimary = false
                }
            };

            context.Addresses.AddRange(addresses);
            context.SaveChanges();

            var order = new Order
            {
                OrderNumber = "ORD-2026-0001",
                UserId = user.Id,
                BuyerProfileId = buyerProfile.Id,
                Status = OrderStatus.Paid,
                Currency = "PLN",
                SubtotalAmount = courses[0].Price + courses[1].Price,
                DiscountAmount = 29.98m,
                TotalAmount = courses[0].Price + courses[1].Price - 29.98m,
                OrderedAt = DateTime.UtcNow.AddDays(-5),
                PaidAt = DateTime.UtcNow.AddDays(-5).AddMinutes(10)
            };

            context.Orders.Add(order);
            context.SaveChanges();

            var orderItems = new List<OrderItem>
            {
                new OrderItem
                {
                    OrderId = order.Id,
                    CourseId = courses[0].Id,
                    Quantity = 1,
                    UnitPrice = courses[0].Price,
                    LineTotal = courses[0].Price,
                    CourseCodeSnapshot = courses[0].Code,
                    CourseTitleSnapshot = courses[0].Title
                },
                new OrderItem
                {
                    OrderId = order.Id,
                    CourseId = courses[1].Id,
                    Quantity = 1,
                    UnitPrice = courses[1].Price,
                    LineTotal = courses[1].Price,
                    CourseCodeSnapshot = courses[1].Code,
                    CourseTitleSnapshot = courses[1].Title
                }
            };

            context.OrderItems.AddRange(orderItems);
            context.SaveChanges();

            var payment = new Payment
            {
                OrderId = order.Id,
                Provider = "Przelewy24",
                ProviderPaymentId = "P24-2026-0001",
                TransactionReference = "TRX-0001",
                Amount = order.TotalAmount,
                Currency = order.Currency,
                Status = PaymentStatus.Succeeded,
                PaidAt = order.PaidAt
            };

            context.Payments.Add(payment);
            context.SaveChanges();

            var enrollments = new List<Enrollment>
            {
                new Enrollment
                {
                    UserId = user.Id,
                    CourseId = courses[0].Id,
                    OrderItemId = orderItems[0].Id,
                    Status = EnrollmentStatus.Active,
                    ProgressPercentage = 45.50m,
                    ActivatedAt = DateTime.UtcNow.AddDays(-4)
                },
                new Enrollment
                {
                    UserId = user.Id,
                    CourseId = courses[1].Id,
                    OrderItemId = orderItems[1].Id,
                    Status = EnrollmentStatus.Active,
                    ProgressPercentage = 10.00m,
                    ActivatedAt = DateTime.UtcNow.AddDays(-4)
                }
            };

            context.Enrollments.AddRange(enrollments);
            context.SaveChanges();
        }
    }
}
