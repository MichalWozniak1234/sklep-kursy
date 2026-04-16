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
            if (context == null)
            {
                throw new ArgumentNullException(nameof(context));
            }

            Console.WriteLine("SeedData.Initialize: checking existing data...");

            var existing = new List<string>();
            if (context.Users.Any()) existing.Add("Users");
            if (context.BuyerProfiles.Any()) existing.Add("BuyerProfiles");
            if (context.Categories.Any()) existing.Add("Categories");
            if (context.Lecturers.Any()) existing.Add("Lecturers");
            if (context.Courses.Any()) existing.Add("Courses");
            if (context.Semesters.Any()) existing.Add("Semesters");
            if (context.CourseEditions.Any()) existing.Add("CourseEditions");
            if (context.CourseEditionLecturers.Any()) existing.Add("CourseEditionLecturers");
            if (context.CourseMeetings.Any()) existing.Add("CourseMeetings");
            if (context.Orders.Any()) existing.Add("Orders");
            if (context.OrderItems.Any()) existing.Add("OrderItems");
            if (context.Payments.Any()) existing.Add("Payments");
            if (context.Enrollments.Any()) existing.Add("Enrollments");

            if (existing.Any())
            {
                Console.WriteLine(
                    $"SeedData.Initialize: skipped - existing data found in: {string.Join(", ", existing)}");
                return;
            }

            var utcNow = DateTime.UtcNow;

            var categories = CreateCategories();
            var lecturers = CreateLecturers();
            var semesters = CreateSemesters();

            context.Categories.AddRange(categories);
            context.Lecturers.AddRange(lecturers);
            context.Semesters.AddRange(semesters);
            context.SaveChanges();

            var courses = CreateCourses();
            context.Courses.AddRange(courses);
            context.SaveChanges();

            var courseEditions = CreateCourseEditions(courses, semesters, utcNow);
            context.CourseEditions.AddRange(courseEditions);
            context.SaveChanges();

            var lecturerAssignments = CreateLecturerAssignments(courseEditions, lecturers);
            context.CourseEditionLecturers.AddRange(lecturerAssignments);
            context.SaveChanges();

            var meetings = CreateMeetings(courseEditions, lecturerAssignments);
            context.CourseMeetings.AddRange(meetings);
            context.SaveChanges();

            var users = CreateUsers(utcNow, 50);
            context.Users.AddRange(users);
            context.SaveChanges();

            var buyerProfiles = CreateBuyerProfiles(users);
            context.BuyerProfiles.AddRange(buyerProfiles);
            context.SaveChanges();

            var orders = CreateOrders(users, buyerProfiles, courseEditions, lecturerAssignments, utcNow);
            context.Orders.AddRange(orders);
            context.SaveChanges();

            var payments = CreatePayments(orders, utcNow);
            context.Payments.AddRange(payments);
            context.SaveChanges();

            var enrollments = CreateEnrollments(users, orders, utcNow);
            context.Enrollments.AddRange(enrollments);
            context.SaveChanges();
        }

        private static List<Category> CreateCategories()
        {
            return new List<Category>
            {
                new() { Name = "Programming" },
                new() { Name = "Design" },
                new() { Name = "Marketing" },
                new() { Name = "Business" },
                new() { Name = "Data Science" },
                new() { Name = "Cybersecurity" },
                new() { Name = "DevOps" },
                new() { Name = "Mobile" },
                new() { Name = "AI" },
                new() { Name = "Project Management" }
            };
        }

        private static List<Lecturer> CreateLecturers()
        {
            var firstNames = new[]
            {
                "Jan", "Anna", "Piotr", "Katarzyna", "Marek",
                "Alicja", "Tomasz", "Magdalena", "Pawel", "Robert"
            };
            var lastNames = new[] { "Kowalski", "Nowak", "Zielinski", "Wisniewski", "Peterson" };

            return Enumerable.Range(0, 50)
                .Select(index => new Lecturer
                {
                    TitlePrefix = index % 4 == 0 ? "dr" : "mgr",
                    FirstName = firstNames[index % firstNames.Length],
                    LastName = lastNames[index / firstNames.Length]
                })
                .ToList();
        }

        private static List<Semester> CreateSemesters()
        {
            return new List<Semester>
            {
                new()
                {
                    Name = "zimowy 2024/2025",
                    Type = SemesterType.Winter,
                    AcademicYearStart = 2024,
                    AcademicYearEnd = 2025,
                    StartDate = new DateTime(2024, 10, 1),
                    EndDate = new DateTime(2025, 2, 28)
                },
                new()
                {
                    Name = "zimowy 2025/2026",
                    Type = SemesterType.Winter,
                    AcademicYearStart = 2025,
                    AcademicYearEnd = 2026,
                    StartDate = new DateTime(2025, 10, 1),
                    EndDate = new DateTime(2026, 2, 28)
                },
                new()
                {
                    Name = "letni 2025/2026",
                    Type = SemesterType.Summer,
                    AcademicYearStart = 2025,
                    AcademicYearEnd = 2026,
                    StartDate = new DateTime(2026, 3, 1),
                    EndDate = new DateTime(2026, 7, 15)
                }
            };
        }

        private static List<Course> CreateCourses()
        {
            var titlesByCategory = new[]
            {
                new[] { "C# dla poczatkujacych", "ASP.NET Core MVC", "JavaScript essentials", "Entity Framework Core", "Blazor Server" },
                new[] { "UI/UX w praktyce", "Projektowanie logo", "Design systemy", "Badania UX", "Typografia cyfrowa" },
                new[] { "Marketing internetowy", "Copywriting sprzedazowy", "Reklamy Meta Ads", "E-mail marketing", "SEO techniczne" },
                new[] { "Analiza biznesowa", "Excel w biznesie", "Negocjacje handlowe", "Modelowanie BPMN", "Przywodztwo produktowe" },
                new[] { "SQL i analiza danych", "Power BI od zera", "Python w analizie", "Statystyka dla analitykow", "Uczenie maszynowe" },
                new[] { "Bezpieczenstwo aplikacji", "Testy penetracyjne", "SOC i reagowanie", "Bezpieczenstwo sieci", "Bezpieczenstwo chmury" },
                new[] { "DevOps od podstaw", "Docker i Kubernetes", "Terraform fundamentals", "CI/CD pipelines", "Azure DevOps" },
                new[] { "Aplikacje mobilne", "Flutter dla sredniozaawansowanych", "Android od podstaw", "React Native start", "SwiftUI start" },
                new[] { "AI dla developerow", "Prompt engineering", "Modele jezykowe w praktyce", "Automatyzacja z AI", "Asystenci AI" },
                new[] { "Zarzadzanie projektami", "Scrum dla zespolow", "Kanban operacyjny", "Zarzadzanie ryzykiem", "Roadmapa projektu" }
            };

            var courses = new List<Course>();
            var courseNumber = 1;

            for (var categoryIndex = 0; categoryIndex < titlesByCategory.Length; categoryIndex++)
            {
                foreach (var title in titlesByCategory[categoryIndex])
                {
                    courses.Add(new Course
                    {
                        Code = $"CRS{courseNumber:D3}",
                        Title = title,
                        Description = $"Kurs {title.ToLowerInvariant()} w praktycznej formule dla uczestnikow.",
                        IsPromoted = courseNumber % 2 == 0,
                        CategoryId = categoryIndex + 1
                    });

                    courseNumber++;
                }
            }

            return courses;
        }

        private static List<CourseEdition> CreateCourseEditions(
            IList<Course> courses,
            IList<Semester> semesters,
            DateTime utcNow)
        {
            return courses
                .Select((course, index) =>
                {
                    var semester = semesters[index % semesters.Count];
                    var status = GetEditionStatus(index);
                    var startDate = semester.StartDate.AddDays(7 + (index % 10) * 4).Date;
                    return new CourseEdition
                    {
                        CourseId = course.Id,
                        Course = course,
                        SemesterId = semester.Id,
                        Semester = semester,
                        EditionCode =
                            $"{course.Code}-{semester.AcademicYearStart}{semester.AcademicYearEnd % 100:D2}-{semester.Type.ToString()[0]}",
                        IsActive = status is CourseEditionStatus.Published
                            or CourseEditionStatus.EnrollmentOpen
                            or CourseEditionStatus.EnrollmentClosed
                            or CourseEditionStatus.InProgress,
                        Status = status,
                        Price = 149.99m + (index % 8) * 20m,
                        Capacity = 300 + index * 5,
                        EnrollmentStartAt = startDate.AddDays(-45),
                        EnrollmentEndAt = startDate.AddDays(-2),
                        StartDate = startDate,
                        EndDate = startDate.AddDays(21),
                        IsCertified = index % 2 == 0,
                        IsTranscriptAvailable = index % 3 != 0,
                        IsSubsidized = index % 4 == 0,
                        TotalDurationMinutes = 9 * 60,
                        LectureDurationMinutes = 4 * 60,
                        ExerciseDurationMinutes = 3 * 60,
                        ProjectDurationMinutes = 2 * 60,
                        DefaultLocation = index % 2 == 0 ? "Clouda" : $"C{(index % 9) + 1:000}",
                        DefaultDeliveryMode = index % 2 == 0 ? "transmisja" : "na zywo",
                        CreateDatetimeAt = utcNow.AddDays(-90 + index)
                    };
                })
                .ToList();
        }

        private static List<CourseEditionLecturer> CreateLecturerAssignments(
            IList<CourseEdition> editions,
            IList<Lecturer> lecturers)
        {
            var assignments = new List<CourseEditionLecturer>();

            foreach (var edition in editions.Select((item, index) => new { item, index }))
            {
                var mainLecturer = lecturers[edition.index % lecturers.Count];
                var exerciseLecturer = lecturers[(edition.index + 10) % lecturers.Count];
                var projectLecturer = edition.index % 4 == 0
                    ? mainLecturer
                    : edition.index % 4 == 1
                        ? exerciseLecturer
                        : lecturers[(edition.index + 20) % lecturers.Count];

                assignments.Add(new CourseEditionLecturer
                {
                    CourseEditionId = edition.item.Id,
                    CourseEdition = edition.item,
                    LecturerId = mainLecturer.Id,
                    Lecturer = mainLecturer,
                    RoleType = LecturerRoleType.MainLecturer
                });
                assignments.Add(new CourseEditionLecturer
                {
                    CourseEditionId = edition.item.Id,
                    CourseEdition = edition.item,
                    LecturerId = exerciseLecturer.Id,
                    Lecturer = exerciseLecturer,
                    RoleType = LecturerRoleType.ExerciseLecturer
                });
                assignments.Add(new CourseEditionLecturer
                {
                    CourseEditionId = edition.item.Id,
                    CourseEdition = edition.item,
                    LecturerId = projectLecturer.Id,
                    Lecturer = projectLecturer,
                    RoleType = LecturerRoleType.ProjectSupervisor
                });
            }

            return assignments;
        }

        private static List<CourseMeeting> CreateMeetings(
            IList<CourseEdition> editions,
            IList<CourseEditionLecturer> assignments)
        {
            var meetings = new List<CourseMeeting>();

            foreach (var edition in editions)
            {
                var editionAssignments = assignments.Where(item => item.CourseEditionId == edition.Id).ToList();
                var lectureStart = edition.StartDate.AddHours(18);
                var exerciseStart = lectureStart.AddDays(7);
                var projectStart = exerciseStart.AddDays(7);

                var cancelledLecture = edition.Id % 5 == 0
                    ? new CourseMeeting
                    {
                        CourseEditionId = edition.Id,
                        LecturerId = editionAssignments.First(item => item.RoleType == LecturerRoleType.MainLecturer).LecturerId,
                        MeetingType = CourseMeetingType.Lecture,
                        StartAt = lectureStart.AddDays(-2),
                        EndAt = lectureStart.AddDays(-2).AddMinutes(135),
                        Location = edition.DefaultLocation,
                        DeliveryMode = edition.DefaultDeliveryMode,
                        Status = CourseMeetingStatus.Cancelled,
                        CancellationReason = "Termin przelozony."
                    }
                    : null;

                if (cancelledLecture != null)
                {
                    meetings.Add(cancelledLecture);
                }

                meetings.Add(new CourseMeeting
                {
                    CourseEditionId = edition.Id,
                    LecturerId = editionAssignments.First(item => item.RoleType == LecturerRoleType.MainLecturer).LecturerId,
                    MeetingType = CourseMeetingType.Lecture,
                    StartAt = lectureStart,
                    EndAt = lectureStart.AddMinutes(135),
                    Location = edition.DefaultLocation,
                    DeliveryMode = edition.DefaultDeliveryMode,
                    RescheduledFromMeeting = cancelledLecture,
                    Status = edition.Status is CourseEditionStatus.Completed or CourseEditionStatus.Archived
                        ? CourseMeetingStatus.Completed
                        : CourseMeetingStatus.Scheduled
                });
                meetings.Add(new CourseMeeting
                {
                    CourseEditionId = edition.Id,
                    LecturerId = editionAssignments.First(item => item.RoleType == LecturerRoleType.ExerciseLecturer).LecturerId,
                    MeetingType = CourseMeetingType.Exercise,
                    StartAt = exerciseStart,
                    EndAt = exerciseStart.AddMinutes(135),
                    Location = edition.DefaultLocation,
                    DeliveryMode = edition.DefaultDeliveryMode
                });
                meetings.Add(new CourseMeeting
                {
                    CourseEditionId = edition.Id,
                    LecturerId = editionAssignments.First(item => item.RoleType == LecturerRoleType.ProjectSupervisor).LecturerId,
                    MeetingType = CourseMeetingType.Project,
                    StartAt = projectStart,
                    EndAt = projectStart.AddMinutes(135),
                    Location = edition.DefaultLocation,
                    DeliveryMode = edition.DefaultDeliveryMode
                });
            }

            return meetings;
        }

        private static List<User> CreateUsers(DateTime utcNow, int count)
        {
            return Enumerable.Range(1, count)
                .Select(index => new User
                {
                    UserName = $"user{index:D2}",
                    Email = $"user{index:D2}@sklep.local",
                    PasswordHash = $"demo-password-hash-{index:D2}",
                    IsEmailConfirmed = index % 2 == 1,
                    IsActive = index % 11 != 0,
                    LastLoginAt = utcNow.AddDays(-index)
                })
                .ToList();
        }

        private static List<BuyerProfile> CreateBuyerProfiles(IList<User> users)
        {
            return users
                .Select((user, index) => new BuyerProfile
                {
                    UserId = user.Id,
                    FirstName = $"Klient{index + 1:D2}",
                    LastName = $"Testowy{index + 1:D2}",
                    Pesel = $"{90010100000 + index:D11}",
                    Gender = index % 2 == 0 ? Gender.Male : Gender.Female,
                    BirthDate = new DateOnly(1990 + index % 8, (index % 12) + 1, (index % 27) + 1),
                    ContactPhoneNumber = $"+48500100{index:D2}",
                    ContactEmail = user.Email,
                    IdentityDocumentType = IdentityDocumentType.NationalIdCard,
                    IdentityDocumentNumber = $"ADA{index + 1:D6}",
                    Country = "Polska",
                    City = "Warszawa",
                    Street = "Testowa",
                    HouseNumber = $"{(index % 20) + 1}",
                    ApartmentNumber = $"{(index % 10) + 1}",
                    PostalCode = "00-001",
                    PostOffice = "Warszawa"
                })
                .ToList();
        }

        private static List<Order> CreateOrders(
            IList<User> users,
            IList<BuyerProfile> buyerProfiles,
            IList<CourseEdition> editions,
            IList<CourseEditionLecturer> assignments,
            DateTime utcNow)
        {
            return buyerProfiles
                .Select((buyerProfile, index) =>
                {
                    var edition = editions[index % editions.Count];
                    var orderDate = utcNow.AddDays(-(index + 1));
                    var orderStatus = GetOrderStatus(index);
                    var discount = index % 4 == 0 ? 10m : 0m;
                    return new Order
                    {
                        OrderNumber = $"ORD-{utcNow.Year}-{index + 1:D4}",
                        UserId = users[index].Id,
                        BuyerProfileId = buyerProfile.Id,
                        Status = orderStatus,
                        Currency = "PLN",
                        SubtotalAmount = edition.Price,
                        DiscountAmount = discount,
                        TotalAmount = edition.Price - discount,
                        OrderedAt = orderDate,
                        PaidAt = orderStatus is OrderStatus.Paid or OrderStatus.Completed
                            ? orderDate.AddHours(2)
                            : null,
                        OrderItems = new List<OrderItem>
                        {
                            new()
                            {
                                CourseEditionId = edition.Id,
                                Quantity = 1,
                                UnitPrice = edition.Price,
                                LineTotal = edition.Price,
                                CourseCodeSnapshot = edition.Course?.Code ?? string.Empty,
                                CourseTitleSnapshot = edition.Course?.Title ?? string.Empty,
                                SemesterNameSnapshot = edition.Semester?.Name ?? string.Empty,
                                MainLecturerSnapshot = BuildMainLecturerName(edition.Id, assignments),
                                DeliveryModeSnapshot = edition.DefaultDeliveryMode,
                                StartDateSnapshot = edition.StartDate,
                                EndDateSnapshot = edition.EndDate,
                                CreateDatetimeAt = orderDate,
                                IsDeleted = false
                            }
                        }
                    };
                })
                .ToList();
        }

        private static List<Payment> CreatePayments(IList<Order> orders, DateTime utcNow)
        {
            var providers = new[] { "PayU", "Stripe", "Tpay", "Przelewy24" };

            return orders
                .Select((order, index) => new { order, index })
                .Where(item => item.order.Status != OrderStatus.Draft)
                .Select(item => new Payment
                {
                    OrderId = item.order.Id,
                    Provider = providers[item.index % providers.Length],
                    ProviderPaymentId = $"PAY-{item.index + 1:D4}",
                    TransactionReference = $"TRX-{item.index + 1:D4}",
                    Amount = item.order.TotalAmount,
                    Currency = item.order.Currency,
                    Status = item.order.Status switch
                    {
                        OrderStatus.Paid => PaymentStatus.Succeeded,
                        OrderStatus.Completed => PaymentStatus.Succeeded,
                        OrderStatus.PendingPayment => PaymentStatus.Pending,
                        OrderStatus.Cancelled => PaymentStatus.Cancelled,
                        OrderStatus.Refunded => PaymentStatus.Refunded,
                        _ => PaymentStatus.Pending
                    },
                    PaidAt = item.order.PaidAt,
                    CreateDatetimeAt = utcNow.AddDays(-(item.index + 1))
                })
                .ToList();
        }

        private static List<Enrollment> CreateEnrollments(IList<User> users, IList<Order> orders, DateTime utcNow)
        {
            return orders
                .SelectMany(order => order.OrderItems, (order, orderItem) => new { order, orderItem })
                .Select((item, index) =>
                {
                    var status = GetEnrollmentStatus(index);
                    var activatedAt = item.order.OrderedAt.AddHours(2);
                    return new Enrollment
                    {
                        UserId = users[index % users.Count].Id,
                        CourseEditionId = item.orderItem.CourseEditionId,
                        OrderItemId = item.orderItem.Id,
                        Status = status,
                        ProgressPercentage = status switch
                        {
                            EnrollmentStatus.Completed => 100m,
                            EnrollmentStatus.Active => 35m + (index % 4) * 12.5m,
                            EnrollmentStatus.Blocked => 26m,
                            EnrollmentStatus.Expired => 62.5m,
                            EnrollmentStatus.Cancelled => 0m,
                            _ => 0m
                        },
                        ActivatedAt = activatedAt,
                        CompletedAt = status == EnrollmentStatus.Completed ? activatedAt.AddDays(21) : null,
                        ExpiresAt = status == EnrollmentStatus.Expired ? activatedAt.AddMonths(6) : null,
                        CreateDatetimeAt = utcNow.AddDays(-(index + 1)),
                        IsDeleted = false
                    };
                })
                .ToList();
        }

        private static CourseEditionStatus GetEditionStatus(int index)
        {
            return (index % 8) switch
            {
                0 => CourseEditionStatus.Draft,
                1 => CourseEditionStatus.Published,
                2 => CourseEditionStatus.EnrollmentOpen,
                3 => CourseEditionStatus.EnrollmentClosed,
                4 => CourseEditionStatus.InProgress,
                5 => CourseEditionStatus.Completed,
                6 => CourseEditionStatus.Archived,
                _ => CourseEditionStatus.Cancelled
            };
        }

        private static OrderStatus GetOrderStatus(int index)
        {
            return (index % 6) switch
            {
                0 => OrderStatus.Draft,
                1 => OrderStatus.PendingPayment,
                2 => OrderStatus.Paid,
                3 => OrderStatus.Cancelled,
                4 => OrderStatus.Refunded,
                _ => OrderStatus.Completed
            };
        }

        private static EnrollmentStatus GetEnrollmentStatus(int index)
        {
            return (index % 5) switch
            {
                0 => EnrollmentStatus.Completed,
                1 => EnrollmentStatus.Active,
                2 => EnrollmentStatus.Blocked,
                3 => EnrollmentStatus.Expired,
                _ => EnrollmentStatus.Cancelled
            };
        }

        private static string BuildMainLecturerName(
            int courseEditionId,
            IEnumerable<CourseEditionLecturer> assignments)
        {
            var mainLecturer = assignments
                .Where(item =>
                    item.CourseEditionId == courseEditionId &&
                    item.RoleType == LecturerRoleType.MainLecturer &&
                    item.Lecturer != null)
                .Select(item => item.Lecturer)
                .FirstOrDefault();

            if (mainLecturer is null)
            {
                return string.Empty;
            }

            return string.Join(
                " ",
                new[] { mainLecturer.TitlePrefix, mainLecturer.FirstName, mainLecturer.LastName }
                    .Where(value => !string.IsNullOrWhiteSpace(value))
                    .Select(value => value!.Trim()));
        }
    }
}
