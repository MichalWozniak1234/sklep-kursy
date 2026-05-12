using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.AspNetCore.Identity;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep
{
    public static class SeedData
    {
        private const int LecturerCount = 500;
        private const int SubjectCount = 50;
        private const int CourseCount = 700;
        private const int UserCount = 50;
        private const int CourseMeetingCount = 50;

        private static readonly DateTime SeedTimestamp = new(2026, 1, 15, 8, 0, 0, DateTimeKind.Utc);

        public static void Initialize(SklepDbContext context)
        {
            if (context.Subjects.Any() ||
                context.Courses.Any() ||
                context.Lecturers.Any() ||
                context.Users.Any())
            {
                InitializeScheduleGroupSeedData(context);
                return;
            }

            var categories = BuildCategories();
            var deliveryForms = BuildCourseDeliveryForms();
            var lecturerTitles = BuildLecturerTitles();
            var semesters = BuildSemesters();
            var lecturers = BuildLecturers(lecturerTitles);
            var subjects = BuildSubjects(categories, deliveryForms);
            var courses = BuildCourses(subjects, semesters, lecturers);
            var users = BuildUsers();
            var studentGroups = BuildStudentGroups();
            var studentGroupMembers = BuildStudentGroupMembers(studentGroups, users);
            var buyerProfiles = BuildBuyerProfiles(users);
            var addresses = BuildAddresses(users, buyerProfiles);
            var orders = BuildOrders(users, buyerProfiles, courses);
            var payments = BuildPayments(orders);
            var enrollments = BuildEnrollments(orders);
            var courseGroups = BuildCourseGroups(courses, studentGroups, studentGroupMembers, enrollments);
            var courseMeetings = BuildCourseMeetings(courses);

            context.Categories.AddRange(categories);
            context.CourseDeliveryForms.AddRange(deliveryForms);
            context.LecturerTitles.AddRange(lecturerTitles);
            context.Semesters.AddRange(semesters);
            context.Lecturers.AddRange(lecturers);
            context.Subjects.AddRange(subjects);
            context.Courses.AddRange(courses);
            context.Users.AddRange(users);
            context.StudentGroups.AddRange(studentGroups);
            context.StudentGroupMembers.AddRange(studentGroupMembers);
            context.BuyerProfiles.AddRange(buyerProfiles);
            context.Addresses.AddRange(addresses);
            context.Orders.AddRange(orders);
            context.Payments.AddRange(payments);
            context.Enrollments.AddRange(enrollments);
            context.CourseGroups.AddRange(courseGroups);
            context.CourseMeetings.AddRange(courseMeetings);

            context.SaveChanges();
        }

        private static void InitializeScheduleGroupSeedData(SklepDbContext context)
        {
            if (!context.StudentGroups.Any())
            {
                var users = context.Users
                    .OrderBy(user => user.UserName)
                    .ToList();

                if (users.Count > 0)
                {
                    var studentGroups = BuildStudentGroups();
                    var studentGroupMembers = BuildStudentGroupMembers(studentGroups, users);

                    context.StudentGroups.AddRange(studentGroups);
                    context.StudentGroupMembers.AddRange(studentGroupMembers);
                    context.SaveChanges();
                }
            }

            if (!context.CourseGroups.Any())
            {
                var courses = context.Courses
                    .OrderBy(course => course.Id)
                    .ToList();
                var studentGroups = context.StudentGroups
                    .OrderBy(group => group.Id)
                    .ToList();
                var studentGroupMembers = context.StudentGroupMembers
                    .OrderBy(member => member.Id)
                    .ToList();
                var enrollments = context.Enrollments
                    .OrderBy(enrollment => enrollment.Id)
                    .ToList();

                if (courses.Count > 0 && studentGroups.Count > 0 && studentGroupMembers.Count > 0)
                {
                    var courseGroups = BuildCourseGroups(courses, studentGroups, studentGroupMembers, enrollments);
                    context.CourseGroups.AddRange(courseGroups);
                    context.SaveChanges();
                }
            }
        }

        private static List<Category> BuildCategories()
        {
            return new List<Category>
            {
                new()
                {
                    Name = "Programowanie",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Analiza danych",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Cyberbezpieczenstwo",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Zarzadzanie IT",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Sztuczna inteligencja",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                }
            };
        }

        private static List<CourseDeliveryForm> BuildCourseDeliveryForms()
        {
            return new List<CourseDeliveryForm>
            {
                new()
                {
                    Name = "Wyklad",
                    HourlyRate = 120m,
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Cwiczenia",
                    HourlyRate = 100m,
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Laboratorium",
                    HourlyRate = 130m,
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Projekt",
                    HourlyRate = 110m,
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Repetytorium",
                    HourlyRate = 90m,
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Warsztat",
                    HourlyRate = 140m,
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                }
            };
        }

        private static List<Semester> BuildSemesters()
        {
            var semesters = new List<Semester>();

            for (var academicYearStart = 2024; academicYearStart < 2030; academicYearStart++)
            {
                var academicYearEnd = academicYearStart + 1;

                semesters.Add(new Semester
                {
                    Name = $"{academicYearStart}/{academicYearEnd} Zima",
                    Type = SemesterType.Winter,
                    AcademicYearStart = academicYearStart,
                    AcademicYearEnd = academicYearEnd,
                    StartDate = new DateTime(academicYearStart, 10, 1, 0, 0, 0, DateTimeKind.Utc),
                    EndDate = new DateTime(academicYearEnd, 2, 15, 0, 0, 0, DateTimeKind.Utc),
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                });

                semesters.Add(new Semester
                {
                    Name = $"{academicYearStart}/{academicYearEnd} Lato",
                    Type = SemesterType.Summer,
                    AcademicYearStart = academicYearStart,
                    AcademicYearEnd = academicYearEnd,
                    StartDate = new DateTime(academicYearEnd, 2, 20, 0, 0, 0, DateTimeKind.Utc),
                    EndDate = new DateTime(academicYearEnd, 7, 5, 0, 0, 0, DateTimeKind.Utc),
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                });
            }

            return semesters;
        }

        private static List<LecturerTitle> BuildLecturerTitles()
        {
            return new List<LecturerTitle>
            {
                new()
                {
                    Name = "mgr",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "dr",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "dr inz.",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "prof.",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "prof. dr hab.",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                }
            };
        }

        private static List<Lecturer> BuildLecturers(IReadOnlyList<LecturerTitle> lecturerTitles)
        {
            string[] firstNames =
            {
                "Adam", "Alicja", "Andrzej", "Barbara", "Beata", "Cezary", "Damian", "Edyta",
                "Filip", "Grzegorz", "Hanna", "Iwona", "Jakub", "Joanna", "Kamil", "Karolina",
                "Lukasz", "Magdalena", "Marek", "Natalia", "Oskar", "Patrycja", "Piotr", "Sandra",
                "Tomasz"
            };
            string[] lastNames =
            {
                "Nowak", "Kowalski", "Wisniewski", "Wojcik", "Kowalczyk", "Kaminska", "Lewandowski",
                "Zielinski", "Szymanski", "Dabrowski", "Kaczmarek", "Mazur", "Krupa", "Pawlak",
                "Kurek", "Jablonski", "Malinowski", "Ostrowski", "Piotrowski", "Grabowski",
                "Michalak", "Zajac", "Czarnecki", "Sikora", "Baran"
            };

            return Enumerable.Range(1, LecturerCount)
                .Select(index => new Lecturer
                {
                    LecturerTitle = lecturerTitles[(index - 1) % lecturerTitles.Count],
                    FirstName = firstNames[(index - 1) % firstNames.Length],
                    LastName = $"{lastNames[(index - 1) % lastNames.Length]}-{index:D3}",
                    Email = $"wykladowca{index:D3}@seed.local",
                    PhoneNumber = $"+48500{index:D6}"[..12],
                    Biography =
                        $"<p>{firstNames[(index - 1) % firstNames.Length]} specjalizuje sie w obszarze dydaktyki akademickiej i prowadzi zajecia praktyczne.</p>",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(index),
                    IsDeleted = false
                })
                .ToList();
        }

        private static List<Subject> BuildSubjects(
            IReadOnlyList<Category> categories,
            IReadOnlyList<CourseDeliveryForm> deliveryForms)
        {
            string[] subjectAreas =
            {
                "Podstawy", "Zaawansowane", "Architektura", "Analityka", "Modelowanie",
                "Zarzadzanie", "Optymalizacja", "Projektowanie", "Automatyzacja", "Bezpieczenstwo"
            };
            string[] subjectTopics =
            {
                "CSharp", "Python", "SQL", "Cloud", "DevOps",
                "Machine Learning", "Data Science", "Frontend", "Backend", "QA"
            };

            return Enumerable.Range(1, SubjectCount)
                .Select(index =>
                {
                    var category = categories[(index - 1) % categories.Count];
                    var area = subjectAreas[(index - 1) % subjectAreas.Length];
                    var topic = subjectTopics[(index - 1) % subjectTopics.Length];

                    var subject = new Subject
                    {
                        Code = $"SUB-{index:D3}",
                        Title = $"{area} {topic}",
                        Description =
                            $"Przedmiot {area.ToLowerInvariant()} {topic.ToLowerInvariant()} z naciskiem na praktyczne zastosowania biznesowe i techniczne.",
                        Category = category,
                        CreateDatetimeAt = SeedTimestamp.AddHours(index),
                        IsDeleted = false
                    };

                    subject.Deliveries = BuildSubjectDeliveries(subject, deliveryForms, index);
                    subject.SuggestedPrice = CalculateSuggestedPrice(subject.Deliveries);
                    return subject;
                })
                .ToList();
        }

        private static List<Course> BuildCourses(
            IReadOnlyList<Subject> subjects,
            IReadOnlyList<Semester> semesters,
            IReadOnlyList<Lecturer> lecturers)
        {
            return Enumerable.Range(1, CourseCount)
                .Select(index =>
                {
                    var subject = subjects[(index - 1) % subjects.Count];
                    var semester = semesters[(index - 1) % semesters.Count];
                    var course = new Course
                    {
                        Subject = subject,
                        Semester = semester,
                        Code = $"CRS-{index:D4}",
                        IsActive = true,
                        Status = GetCourseStatus(index),
                        IsPromoted = index % 10 == 0,
                        Price = 690m + (index % 12) * 110m,
                        Capacity = 24 + (index % 9) * 6,
                        EnrollmentStartAt = semester.StartDate.AddDays(-42 + (index % 7)),
                        EnrollmentEndAt = semester.StartDate.AddDays(-3 + (index % 5)),
                        StartDate = semester.StartDate.AddDays((index - 1) % 28),
                        EndDate = semester.StartDate.AddDays(70 + (index % 35)),
                        IsCertified = index % 2 == 0,
                        IsTranscriptAvailable = index % 3 == 0,
                        IsSubsidized = index % 5 == 0,
                        DefaultLocation = $"Sala {(char)('A' + ((index - 1) % 6))}{100 + index % 40}",
                        DefaultDeliveryMode = GetDeliveryMode(index),
                        CreateDatetimeAt = SeedTimestamp.AddDays(index / 3),
                        IsDeleted = false
                    };

                    course.IsActive = course.Status is not CourseStatus.Archived and not CourseStatus.Cancelled;

                    var deliveries = BuildCourseDeliveries(course, lecturers, index);
                    course.Deliveries = deliveries;
                    course.TotalDurationMinutes = deliveries.Sum(item => item.DurationMinutes);
                    course.MainLecturer = deliveries
                        .OrderBy(item => item.SortOrder)
                        .Select(item => GetPrimaryDeliveryLecturer(item))
                        .FirstOrDefault();

                    return course;
                })
                .ToList();
        }

        private static List<SubjectDelivery> BuildSubjectDeliveries(
            Subject subject,
            IReadOnlyList<CourseDeliveryForm> deliveryForms,
            int subjectIndex)
        {
            var deliveries = new List<SubjectDelivery>();
            var deliveryCount = 2 + (subjectIndex % 3);

            for (var sortOrder = 0; sortOrder < deliveryCount; sortOrder++)
            {
                var form = deliveryForms[(subjectIndex - 1 + sortOrder) % deliveryForms.Count];

                deliveries.Add(new SubjectDelivery
                {
                    Subject = subject,
                    CourseDeliveryForm = form,
                    DurationMinutes = 600 + ((subjectIndex + sortOrder) % 7) * 90,
                    SortOrder = sortOrder + 1,
                    CreateDatetimeAt = SeedTimestamp.AddHours(subjectIndex).AddMinutes(sortOrder),
                    IsDeleted = false
                });
            }

            return deliveries;
        }

        private static List<CourseDelivery> BuildCourseDeliveries(
            Course course,
            IReadOnlyList<Lecturer> lecturers,
            int courseIndex)
        {
            return course.Subject?.Deliveries
                .OrderBy(item => item.SortOrder)
                .Select((subjectDelivery, index) =>
                {
                    var lecturer = lecturers[(courseIndex * 3 + index * 17) % lecturers.Count];

                    return new CourseDelivery
                    {
                        Course = course,
                        SubjectDelivery = subjectDelivery,
                        CourseDeliveryForm = subjectDelivery.CourseDeliveryForm,
                        Lecturers =
                        [
                            new CourseDeliveryLecturer
                            {
                                Lecturer = lecturer,
                                SortOrder = 1,
                                CreateDatetimeAt = SeedTimestamp.AddDays(courseIndex / 7).AddMinutes(index),
                                IsDeleted = false
                            }
                        ],
                        DurationMinutes = subjectDelivery.DurationMinutes,
                        SortOrder = subjectDelivery.SortOrder,
                        CreateDatetimeAt = SeedTimestamp.AddDays(courseIndex / 7).AddMinutes(index),
                        IsDeleted = false
                    };
                })
                .ToList() ?? new List<CourseDelivery>();
        }

        private static decimal CalculateSuggestedPrice(IEnumerable<SubjectDelivery> deliveries)
        {
            var suggestedPrice = deliveries.Sum(delivery =>
                delivery.DurationMinutes / 60m * (delivery.CourseDeliveryForm?.HourlyRate ?? 0m));

            return Math.Round(suggestedPrice, 0, MidpointRounding.AwayFromZero);
        }

        private static Lecturer? GetPrimaryDeliveryLecturer(CourseDelivery delivery)
        {
            return delivery.Lecturers
                .Where(item => !item.IsDeleted)
                .OrderBy(item => item.SortOrder)
                .Select(item => item.Lecturer)
                .FirstOrDefault();
        }

        private static List<User> BuildUsers()
        {
            var passwordHasher = new PasswordHasher<User>();

            return Enumerable.Range(1, UserCount)
                .Select(index =>
                {
                    var userName = $"student{index:D3}";
                    var email = $"{userName}@seed.local";
                    var user = new User
                    {
                        Id = Guid.NewGuid().ToString(),
                        UserName = userName,
                        NormalizedUserName = userName.ToUpperInvariant(),
                        Email = email,
                        NormalizedEmail = email.ToUpperInvariant(),
                        EmailConfirmed = true,
                        IsActive = true,
                        LastLoginAt = SeedTimestamp.AddDays(-index),
                        CreateDatetimeAt = SeedTimestamp.AddMinutes(index * 2),
                        IsDeleted = false
                    };

                    user.PasswordHash = passwordHasher.HashPassword(user, "Seed1234");

                    return user;
                })
                .ToList();
        }

        private static List<BuyerProfile> BuildBuyerProfiles(IReadOnlyList<User> users)
        {
            string[] firstNames =
            {
                "Anna", "Bartosz", "Celina", "Daniel", "Emilia",
                "Franciszek", "Gabriela", "Hubert", "Izabela", "Jan",
                "Klaudia", "Leon", "Monika", "Nikodem", "Olga",
                "Pawel", "Roksana", "Sebastian", "Urszula", "Weronika"
            };
            string[] lastNames =
            {
                "Adamska", "Borkowski", "Chmiel", "Domanska", "Eljasz",
                "Frackowiak", "Gorska", "Herman", "Idzik", "Jagoda",
                "Kubiak", "Lis", "Maj", "Nawrot", "Orlowski",
                "Piatek", "Rybak", "Szczepanski", "Urban", "Wrona"
            };

            return Enumerable.Range(1, users.Count)
                .Select(index => new BuyerProfile
                {
                    User = users[index - 1],
                    FirstName = firstNames[(index - 1) % firstNames.Length],
                    MiddleName = index % 4 == 0 ? "Maria" : string.Empty,
                    LastName = $"{lastNames[(index - 1) % lastNames.Length]}-{index:D2}",
                    Pesel = $"880101{index:D5}"[..11],
                    Gender = index % 2 == 0 ? Gender.Female : Gender.Male,
                    BirthDate = new DateOnly(1988 + index % 12, (index % 12) + 1, (index % 27) + 1),
                    ContactPhoneNumber = $"+4850010{index:D4}"[..12],
                    ContactEmail = users[index - 1].Email ?? string.Empty,
                    IdentityDocumentType = (IdentityDocumentType)(index % 5),
                    IdentityDocumentNumber = $"DOC-{index:D6}",
                    Country = "Polska",
                    City = $"Miasto {((index - 1) % 15) + 1}",
                    Street = $"Ulica {(index - 1) % 20 + 1}",
                    HouseNumber = $"{(index - 1) % 40 + 1}",
                    ApartmentNumber = index % 3 == 0 ? $"{(index - 1) % 12 + 1}" : string.Empty,
                    PostalCode = $"{10 + (index - 1) % 80:D2}-{100 + (index - 1) % 900:D3}",
                    PostOffice = $"Poczta {((index - 1) % 10) + 1}",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(index * 3),
                    IsDeleted = false
                })
                .ToList();
        }

        private static List<StudentGroup> BuildStudentGroups()
        {
            return new List<StudentGroup>
            {
                new()
                {
                    Code = "GRP-159-INF-STAC",
                    Name = "Informatyka stacjonarnie GRP 159",
                    IsActive = true,
                    CurrentSemesterNumber = 1,
                    Notes = "Grupa seed dla harmonogramu stacjonarnego.",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Code = "GRP-160-INF-STAC",
                    Name = "Informatyka stacjonarnie GRP 160",
                    IsActive = true,
                    CurrentSemesterNumber = 1,
                    Notes = "Grupa seed dla harmonogramu stacjonarnego.",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(1),
                    IsDeleted = false
                },
                new()
                {
                    Code = "GRP-201-INF-ONL",
                    Name = "Informatyka online GRP 201",
                    IsActive = true,
                    CurrentSemesterNumber = 1,
                    Notes = "Grupa seed dla harmonogramu online.",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(2),
                    IsDeleted = false
                },
                new()
                {
                    Code = "GRP-202-INF-ONL",
                    Name = "Informatyka online GRP 202",
                    IsActive = true,
                    CurrentSemesterNumber = 1,
                    Notes = "Grupa seed dla harmonogramu online.",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(3),
                    IsDeleted = false
                },
                new()
                {
                    Code = "GRP-301-DS-STAC",
                    Name = "Data Science stacjonarnie GRP 301",
                    IsActive = true,
                    CurrentSemesterNumber = 3,
                    Notes = "Grupa seed dla specjalizacji Data Science.",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(4),
                    IsDeleted = false
                },
                new()
                {
                    Code = "GRP-401-CYB-ONL",
                    Name = "Cyberbezpieczenstwo online GRP 401",
                    IsActive = true,
                    CurrentSemesterNumber = 4,
                    Notes = "Grupa seed dla specjalizacji Cyberbezpieczenstwo.",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(5),
                    IsDeleted = false
                }
            };
        }

        private static List<StudentGroupMember> BuildStudentGroupMembers(
            IReadOnlyList<StudentGroup> studentGroups,
            IReadOnlyList<User> users)
        {
            return users
                .Select((user, index) => new StudentGroupMember
                {
                    StudentGroup = studentGroups[index % studentGroups.Count],
                    User = user,
                    IsActive = true,
                    JoinedAt = SeedTimestamp.AddDays(-30 + index % 20),
                    Notes = "Czlonek grupy seed.",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(index),
                    IsDeleted = false
                })
                .ToList();
        }

        private static List<Address> BuildAddresses(
            IReadOnlyList<User> users,
            IReadOnlyList<BuyerProfile> buyerProfiles)
        {
            return Enumerable.Range(1, UserCount)
                .Select(index => new Address
                {
                    User = users[index - 1],
                    BuyerProfile = buyerProfiles[index - 1],
                    AddressType = (index % 4) switch
                    {
                        0 => AddressType.Billing,
                        1 => AddressType.Residential,
                        2 => AddressType.Correspondence,
                        _ => AddressType.Shipping
                    },
                    Country = "Polska",
                    City = buyerProfiles[index - 1].City,
                    Street = buyerProfiles[index - 1].Street,
                    HouseNumber = buyerProfiles[index - 1].HouseNumber,
                    ApartmentNumber = buyerProfiles[index - 1].ApartmentNumber,
                    PostalCode = buyerProfiles[index - 1].PostalCode,
                    PostOffice = buyerProfiles[index - 1].PostOffice,
                    IsPrimary = true,
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(index * 4),
                    IsDeleted = false
                })
                .ToList();
        }

        private static List<Order> BuildOrders(
            IReadOnlyList<User> users,
            IReadOnlyList<BuyerProfile> buyerProfiles,
            IReadOnlyList<Course> courses)
        {
            var activeCourses = courses
                .Where(course => course.Status is not CourseStatus.Cancelled and not CourseStatus.Archived)
                .ToList();

            return Enumerable.Range(1, UserCount)
                .Select(index =>
                {
                    var course = activeCourses[(index * 11) % activeCourses.Count];
                    var lecturer = course.Deliveries
                        .OrderBy(item => item.SortOrder)
                        .Select(item => GetPrimaryDeliveryLecturer(item))
                        .FirstOrDefault();
                    var subtotal = course.Price;
                    var discount = index % 5 == 0 ? 50m : 0m;
                    var paidAt = SeedTimestamp.AddDays(-(index % 9));

                    var order = new Order
                    {
                        OrderNumber = $"ORD-2026-{index:D4}",
                        User = users[index - 1],
                        BuyerProfile = buyerProfiles[index - 1],
                        Status = index % 4 == 0 ? OrderStatus.Completed : OrderStatus.Paid,
                        Currency = "PLN",
                        SubtotalAmount = subtotal,
                        DiscountAmount = discount,
                        TotalAmount = subtotal - discount,
                        OrderedAt = paidAt.AddHours(-4),
                        PaidAt = paidAt,
                        CreateDatetimeAt = SeedTimestamp.AddDays(index),
                        IsDeleted = false
                    };

                    order.OrderItems.Add(new OrderItem
                    {
                        Order = order,
                        Course = course,
                        Quantity = 1,
                        UnitPrice = course.Price,
                        LineTotal = course.Price,
                        CourseCodeSnapshot = course.Subject?.Code ?? string.Empty,
                        CourseTitleSnapshot = course.Subject?.Title ?? string.Empty,
                        SemesterNameSnapshot = course.Semester?.Name ?? string.Empty,
                        LecturerSnapshot = lecturer is null
                            ? string.Empty
                            : string.Join(
                                " ",
                                new[] { lecturer.LecturerTitle?.Name, lecturer.FirstName, lecturer.LastName }
                                    .Where(value => !string.IsNullOrWhiteSpace(value))),
                        DeliveryModeSnapshot = course.DefaultDeliveryMode,
                        StartDateSnapshot = course.StartDate,
                        EndDateSnapshot = course.EndDate,
                        CreateDatetimeAt = SeedTimestamp.AddDays(index).AddMinutes(5),
                        IsDeleted = false
                    });

                    return order;
                })
                .ToList();
        }

        private static List<Payment> BuildPayments(IReadOnlyList<Order> orders)
        {
            return orders
                .Select((order, index) => new Payment
                {
                    Order = order,
                    Provider = index % 2 == 0 ? "PayU" : "Przelewy24",
                    ProviderPaymentId = $"PAY-{index + 1:D5}",
                    TransactionReference = $"TX-{20260000 + index + 1}",
                    Amount = order.TotalAmount,
                    Currency = order.Currency,
                    Status = PaymentStatus.Succeeded,
                    PaidAt = order.PaidAt,
                    CreateDatetimeAt = order.CreateDatetimeAt.AddMinutes(15),
                    IsDeleted = false
                })
                .ToList();
        }

        private static List<Enrollment> BuildEnrollments(IReadOnlyList<Order> orders)
        {
            return orders
                .Select((order, index) =>
                {
                    var orderItem = order.OrderItems.Single();
                    var status = (index % 5) switch
                    {
                        0 => EnrollmentStatus.Completed,
                        1 => EnrollmentStatus.Active,
                        2 => EnrollmentStatus.Active,
                        3 => EnrollmentStatus.Blocked,
                        _ => EnrollmentStatus.Expired
                    };

                    var enrollment = new Enrollment
                    {
                        User = order.User,
                        Course = orderItem.Course,
                        OrderItem = orderItem,
                        Status = status,
                        ProgressPercentage = status == EnrollmentStatus.Completed
                            ? 100m
                            : 35m + (index % 6) * 10m,
                        ActivatedAt = order.PaidAt ?? order.OrderedAt,
                        CreateDatetimeAt = order.CreateDatetimeAt.AddHours(1),
                        IsDeleted = false
                    };

                    if (status == EnrollmentStatus.Completed)
                    {
                        enrollment.CompletedAt = enrollment.ActivatedAt.AddDays(120);
                    }

                    if (status == EnrollmentStatus.Expired)
                    {
                        enrollment.ExpiresAt = enrollment.ActivatedAt.AddDays(180);
                    }

                    return enrollment;
                })
                .ToList();
        }

        private static List<CourseGroup> BuildCourseGroups(
            IReadOnlyList<Course> courses,
            IReadOnlyList<StudentGroup> studentGroups,
            IReadOnlyList<StudentGroupMember> studentGroupMembers,
            IReadOnlyList<Enrollment> enrollments)
        {
            var activeCourses = courses
                .Where(course => course.Status is not CourseStatus.Cancelled and not CourseStatus.Archived)
                .Take(18)
                .ToList();

            return activeCourses
                .Select((course, index) =>
                {
                    var primaryStudentGroup = studentGroups[index % studentGroups.Count];
                    var secondaryStudentGroup = index % 4 == 0
                        ? studentGroups[(index + 1) % studentGroups.Count]
                        : null;
                    var linkedStudentGroups = secondaryStudentGroup is null
                        ? new[] { primaryStudentGroup }
                        : new[] { primaryStudentGroup, secondaryStudentGroup };
                    var users = studentGroupMembers
                        .Where(member => linkedStudentGroups.Contains(member.StudentGroup!))
                        .Select(member => member.User!)
                        .Distinct()
                        .Take(14)
                        .ToList();

                    var group = new CourseGroup
                    {
                        Course = course,
                        Name = $"{course.Code} / {string.Join("+", linkedStudentGroups.Select(group => group.Code))}",
                        IsActive = true,
                        CreateDatetimeAt = SeedTimestamp.AddDays(index),
                        IsDeleted = false
                    };

                    group.StudentGroups = linkedStudentGroups
                        .Select((studentGroup, relationIndex) => new CourseGroupStudentGroup
                        {
                            CourseGroup = group,
                            StudentGroup = studentGroup,
                            CreateDatetimeAt = SeedTimestamp.AddDays(index).AddMinutes(relationIndex),
                            IsDeleted = false
                        })
                        .ToList();

                    group.Members = users
                        .Select((user, memberIndex) => new CourseGroupMember
                        {
                            CourseGroup = group,
                            User = user,
                            Enrollment = enrollments.FirstOrDefault(enrollment =>
                                enrollment.User == user && enrollment.Course == course),
                            IsActive = true,
                            ImportedFromStudentGroup = true,
                            CreateDatetimeAt = SeedTimestamp.AddDays(index).AddMinutes(memberIndex + 5),
                            IsDeleted = false
                        })
                        .ToList();

                    return group;
                })
                .ToList();
        }

        private static List<CourseMeeting> BuildCourseMeetings(IReadOnlyList<Course> courses)
        {
            var activeCourses = courses
                .Where(course => course.Deliveries.Any() && course.Status is not CourseStatus.Cancelled)
                .Take(CourseMeetingCount)
                .ToList();

            return activeCourses
                .Select((course, index) =>
                {
                    var delivery = course.Deliveries.OrderBy(item => item.SortOrder).First();
                    var startAt = course.StartDate.AddDays(index % 14).AddHours(8 + index % 6);

                    return new CourseMeeting
                    {
                        Course = course,
                        CourseDelivery = delivery,
                        Lecturer = GetPrimaryDeliveryLecturer(delivery)!,
                        MeetingType = MapMeetingType(delivery.CourseDeliveryForm?.Name),
                        StartAt = startAt,
                        EndAt = startAt.AddMinutes(90),
                        Location = course.DefaultLocation,
                        DeliveryMode = course.DefaultDeliveryMode,
                        Status = index % 6 == 0 ? CourseMeetingStatus.Completed : CourseMeetingStatus.Scheduled,
                        CancellationReason = string.Empty,
                        Topic = $"Zajecia {index + 1} dla {course.Code}",
                        Notes = $"Automatycznie wygenerowane spotkanie dla kursu {course.Code}.",
                        CreateDatetimeAt = course.CreateDatetimeAt.AddHours(6),
                        IsDeleted = false
                    };
                })
                .ToList();
        }

        private static CourseStatus GetCourseStatus(int index)
        {
            return (index % 10) switch
            {
                0 => CourseStatus.Archived,
                1 => CourseStatus.Published,
                2 => CourseStatus.EnrollmentOpen,
                3 => CourseStatus.EnrollmentClosed,
                4 => CourseStatus.InProgress,
                5 => CourseStatus.Completed,
                6 => CourseStatus.Published,
                7 => CourseStatus.EnrollmentOpen,
                8 => CourseStatus.Cancelled,
                _ => CourseStatus.InProgress
            };
        }

        private static string GetDeliveryMode(int index)
        {
            return (index % 3) switch
            {
                0 => "Online",
                1 => "Stacjonarnie",
                _ => "Hybrydowo"
            };
        }

        private static CourseMeetingType MapMeetingType(string? deliveryFormName)
        {
            return deliveryFormName switch
            {
                "Cwiczenia" => CourseMeetingType.Exercise,
                "Projekt" => CourseMeetingType.Project,
                _ => CourseMeetingType.Lecture
            };
        }
    }
}
