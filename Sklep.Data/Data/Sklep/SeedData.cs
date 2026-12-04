using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Data.Data.Sklep.Identity;

using Sklep.Models;

namespace Sklep.Data.Data.Sklep
{
    public static class SeedData
    {
        private const int LecturerCount = 500;
        private const int SubjectCount = 50;
        private const int CourseCount = 700;
        private const int UserCount = 50;
        private const int StudentSeedCount = 400;
        private const int CustomerSeedCount = 100;
        private const int CustomerBuyerSeedCount = 70;
        private const int CourseMeetingCount = 50;
        private const string SeedStudentPassword = "Seed1234";
        private const string SeedCustomerPassword = "Customer1234";

        private static readonly DateTime SeedTimestamp = new(2026, 1, 15, 8, 0, 0, DateTimeKind.Utc);

        public static void Initialize(SklepDbContext context)
        {
            if (context.Subjects.Any() ||
                context.Courses.Any() ||
                context.Lecturers.Any() ||
                context.Categories.Any())
            {
                InitializeScheduleGroupSeedData(context);
                return;
            }

            var categories = BuildCategories();
            var deliveryForms = BuildCourseDeliveryForms();
            EnsureDeliveryModeSeedData(context);
            EnsureRoomSeedData(context);
            var deliveryModes = context.DeliveryModes
                .Where(item => !item.IsDeleted)
                .ToList();
            var rooms = context.Rooms
                .Where(item => !item.IsDeleted)
                .ToList();
            var lecturerTitles = BuildLecturerTitles();
            var semesters = BuildSemesters();
            var lecturers = BuildLecturers(lecturerTitles);
            var subjects = BuildSubjects(categories, deliveryForms);
            var courses = BuildCourses(subjects, semesters, lecturers, deliveryModes);
            var users = BuildUsers(StudentSeedCount);
            var buyerUsers = users.Take(UserCount).ToList();
            var customerUsers = BuildCustomerUsers(CustomerSeedCount);
            var customerBuyerUsers = customerUsers.Take(CustomerBuyerSeedCount).ToList();
            var studentProfiles = BuildStudentProfiles(users);
            var studentGroups = BuildStudentGroups();
            var studentGroupMembers = BuildStudentGroupMembers(studentGroups, studentProfiles);
            var buyerProfiles = BuildBuyerProfiles(buyerUsers);
            var customerBuyerProfiles = BuildBuyerProfiles(customerBuyerUsers, 5000);
            var addresses = BuildAddresses(buyerUsers, buyerProfiles)
                .Concat(BuildAddresses(customerBuyerUsers, customerBuyerProfiles, 5000))
                .ToList();
            var orders = BuildOrders(buyerUsers, buyerProfiles, courses)
                .Concat(BuildOrders(customerBuyerUsers, customerBuyerProfiles, GetCustomerSeedCourses(courses), "ORD-CUST-2026", 10000))
                .ToList();
            var payments = BuildPayments(orders);
            var enrollments = BuildEnrollments(orders);
            var courseGroups = BuildCourseGroups(courses, studentGroups, studentGroupMembers, enrollments);
            var courseMeetings = BuildCourseMeetings(courses, rooms);

            var studentRole = EnsureStudentRole(context);
            var customerRole = EnsureCustomerRole(context);
            var studentUserRoles = BuildStudentUserRoles(users, studentRole);
            var customerUserRoles = BuildCustomerUserRoles(customerUsers, customerRole);

            context.Categories.AddRange(categories);
            context.CourseDeliveryForms.AddRange(deliveryForms);
            context.LecturerTitles.AddRange(lecturerTitles);
            context.Semesters.AddRange(semesters);
            context.Lecturers.AddRange(lecturers);
            context.Subjects.AddRange(subjects);
            context.Courses.AddRange(courses);
            context.Users.AddRange(users);
            context.Users.AddRange(customerUsers);
            context.StudentProfiles.AddRange(studentProfiles);
            context.StudentGroups.AddRange(studentGroups);
            context.StudentGroupMembers.AddRange(studentGroupMembers);
            context.BuyerProfiles.AddRange(buyerProfiles);
            context.BuyerProfiles.AddRange(customerBuyerProfiles);
            context.Addresses.AddRange(addresses);
            context.Orders.AddRange(orders);
            context.Payments.AddRange(payments);
            context.Enrollments.AddRange(enrollments);
            context.CourseGroups.AddRange(courseGroups);
            context.CourseMeetings.AddRange(courseMeetings);
            context.UserRoles.AddRange(studentUserRoles);
            context.UserRoles.AddRange(customerUserRoles);

            context.SaveChanges();
        }

        private static void InitializeScheduleGroupSeedData(SklepDbContext context)
        {
            EnsureDeliveryModeSeedData(context);
            EnsureRoomSeedData(context);
            EnsureStudentSeedData(context);
            EnsureCustomerSeedData(context);

            if (!context.StudentGroups.Any())
            {
                var studentProfiles = GetSeedStudentProfiles(context);

                if (studentProfiles.Count > 0)
                {
                    var studentGroups = BuildStudentGroups();
                    var studentGroupMembers = BuildStudentGroupMembers(studentGroups, studentProfiles);

                    context.StudentGroups.AddRange(studentGroups);
                    context.StudentGroupMembers.AddRange(studentGroupMembers);
                    context.SaveChanges();
                }
            }
            else
            {
                EnsureSeedStudentGroupMembers(context);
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
                    .Include(member => member.StudentProfile)
                    .ThenInclude(profile => profile!.User)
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

            EnsureSeedCourseGroupMembers(context);
        }

        private static void EnsureStudentSeedData(SklepDbContext context)
        {
            var studentRole = EnsureStudentRole(context);
            var seedUsers = EnsureSeedStudentUsers(context);
            RemoveForbiddenRolesFromSeedStudents(context, seedUsers);
            context.SaveChanges();

            seedUsers = GetSeedStudentUsers(context);
            EnsureSeedStudentProfiles(context, seedUsers);
            EnsureStudentUserRoles(context, studentRole, seedUsers);
            context.SaveChanges();
        }

        private static void EnsureCustomerSeedData(SklepDbContext context)
        {
            var customerRole = EnsureCustomerRole(context);
            var seedUsers = EnsureSeedCustomerUsers(context);
            RemoveForbiddenRolesFromSeedCustomers(context, seedUsers);
            context.SaveChanges();

            seedUsers = GetSeedCustomerUsers(context);
            EnsureCustomerUserRoles(context, customerRole, seedUsers);
            context.SaveChanges();

            EnsureSeedCustomerBuyerProfilesAndOrders(context, seedUsers);
        }

        private static Role EnsureStudentRole(SklepDbContext context)
        {
            return EnsureRole(context, RoleNames.Student);
        }

        private static Role EnsureCustomerRole(SklepDbContext context)
        {
            return EnsureRole(context, RoleNames.Customer);
        }

        private static Role EnsureRole(SklepDbContext context, string roleName)
        {
            var normalizedRoleName = roleName.ToUpperInvariant();
            var role = context.Roles
                .IgnoreQueryFilters()
                .FirstOrDefault(role => role.NormalizedName == normalizedRoleName);

            if (role is not null)
            {
                if (role.IsDeleted)
                {
                    role.IsDeleted = false;
                }

                return role;
            }

            role = new Role
            {
                Id = Guid.NewGuid().ToString(),
                Name = roleName,
                NormalizedName = normalizedRoleName,
                ConcurrencyStamp = Guid.NewGuid().ToString(),
                CreateDatetimeAt = SeedTimestamp,
                IsDeleted = false
            };

            context.Roles.Add(role);
            return role;
        }

        private static List<User> EnsureSeedStudentUsers(SklepDbContext context)
        {
            var passwordHasher = new PasswordHasher<User>();
            var normalizedNames = BuildSeedStudentNormalizedUserNames();
            var usersByIndex = context.Users
                .Where(user =>
                    (user.NormalizedUserName != null && normalizedNames.Contains(user.NormalizedUserName)) ||
                    (user.NormalizedEmail != null && normalizedNames.Contains(user.NormalizedEmail)))
                .AsEnumerable()
                .Select(user => new { User = user, Index = GetSeedStudentIndex(user.UserName) ?? GetSeedStudentIndex(user.Email) })
                .Where(item => item.Index.HasValue)
                .GroupBy(item => item.Index!.Value)
                .ToDictionary(group => group.Key, group => group.First().User);

            foreach (var index in Enumerable.Range(1, StudentSeedCount))
            {
                if (usersByIndex.TryGetValue(index, out var existingUser))
                {
                    ApplySeedStudentUserIdentity(existingUser, index);
                    continue;
                }

                var user = BuildSeedStudentUser(index, passwordHasher);
                context.Users.Add(user);
                usersByIndex[index] = user;
            }

            return usersByIndex
                .Values
                .OrderBy(user => user.UserName)
                .ToList();
        }

        private static List<User> GetSeedStudentUsers(SklepDbContext context)
        {
            var normalizedNames = BuildSeedStudentNormalizedUserNames();

            return context.Users
                .Where(user => user.NormalizedUserName != null && normalizedNames.Contains(user.NormalizedUserName))
                .OrderBy(user => user.UserName)
                .ToList();
        }

        private static List<User> EnsureSeedCustomerUsers(SklepDbContext context)
        {
            var passwordHasher = new PasswordHasher<User>();
            var normalizedNames = BuildSeedCustomerNormalizedUserNames();
            var usersByNormalizedName = context.Users
                .Where(user => user.NormalizedUserName != null && normalizedNames.Contains(user.NormalizedUserName))
                .ToDictionary(user => user.NormalizedUserName!, StringComparer.OrdinalIgnoreCase);

            foreach (var index in Enumerable.Range(1, CustomerSeedCount))
            {
                var normalizedUserName = BuildSeedCustomerUserName(index).ToUpperInvariant();

                if (usersByNormalizedName.ContainsKey(normalizedUserName))
                {
                    continue;
                }

                var user = BuildSeedCustomerUser(index, passwordHasher);
                context.Users.Add(user);
                usersByNormalizedName[normalizedUserName] = user;
            }

            return usersByNormalizedName
                .Values
                .OrderBy(user => user.UserName)
                .ToList();
        }

        private static List<User> GetSeedCustomerUsers(SklepDbContext context)
        {
            var normalizedNames = BuildSeedCustomerNormalizedUserNames();

            return context.Users
                .Where(user => user.NormalizedUserName != null && normalizedNames.Contains(user.NormalizedUserName))
                .OrderBy(user => user.UserName)
                .ToList();
        }

        private static void EnsureSeedStudentProfiles(SklepDbContext context, IReadOnlyList<User> seedUsers)
        {
            var existingProfilesByUserId = context.StudentProfiles
                .ToDictionary(profile => profile.UserId, StringComparer.OrdinalIgnoreCase);

            var forbiddenUserIds = GetUsersWithForbiddenStudentRoles(context);

            foreach (var user in seedUsers)
            {
                var index = GetSeedStudentIndex(user.UserName) ?? GetSeedStudentIndex(user.Email);
                if (index is null)
                {
                    continue;
                }

                if (existingProfilesByUserId.TryGetValue(user.Id, out var existingProfile))
                {
                    ApplySeedStudentProfileEmails(existingProfile, user, index.Value);
                    continue;
                }

                if (forbiddenUserIds.Contains(user.Id))
                {
                    continue;
                }

                context.StudentProfiles.Add(BuildStudentProfile(user, index.Value));
            }
        }

        private static void EnsureStudentUserRoles(
            SklepDbContext context,
            Role studentRole,
            IReadOnlyList<User> seedUsers)
        {
            var userIds = seedUsers
                .Select(user => user.Id)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            var forbiddenUserIds = GetUsersWithForbiddenStudentRoles(context);
            var existingStudentRoleUserIds = context.UserRoles
                .Where(userRole => userRole.RoleId == studentRole.Id && userIds.Contains(userRole.UserId))
                .Select(userRole => userRole.UserId)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var studentUserRoles = seedUsers
                .Where(user => !forbiddenUserIds.Contains(user.Id))
                .Where(user => !existingStudentRoleUserIds.Contains(user.Id))
                .Select(user => new UserRole
                {
                    UserId = user.Id,
                    RoleId = studentRole.Id
                })
                .ToList();

            context.UserRoles.AddRange(studentUserRoles);
        }

        private static void EnsureCustomerUserRoles(
            SklepDbContext context,
            Role customerRole,
            IReadOnlyList<User> seedUsers)
        {
            var userIds = seedUsers
                .Select(user => user.Id)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            var existingCustomerRoleUserIds = context.UserRoles
                .Where(userRole => userRole.RoleId == customerRole.Id && userIds.Contains(userRole.UserId))
                .Select(userRole => userRole.UserId)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var customerUserRoles = seedUsers
                .Where(user => !existingCustomerRoleUserIds.Contains(user.Id))
                .Select(user => new UserRole
                {
                    UserId = user.Id,
                    RoleId = customerRole.Id
                })
                .ToList();

            context.UserRoles.AddRange(customerUserRoles);
        }

        private static void RemoveForbiddenRolesFromSeedStudents(SklepDbContext context, IReadOnlyList<User> seedUsers)
        {
            var userIds = seedUsers
                .Select(user => user.Id)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            var forbiddenRoleIds = context.Roles
                .Where(role => role.NormalizedName == RoleNames.Admin.ToUpperInvariant()
                               || role.NormalizedName == RoleNames.Employee.ToUpperInvariant()
                               || role.NormalizedName == RoleNames.Customer.ToUpperInvariant())
                .Select(role => role.Id)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var forbiddenUserRoles = context.UserRoles
                .Where(userRole => userIds.Contains(userRole.UserId)
                                   && forbiddenRoleIds.Contains(userRole.RoleId))
                .ToList();

            context.UserRoles.RemoveRange(forbiddenUserRoles);
        }

        private static void RemoveForbiddenRolesFromSeedCustomers(SklepDbContext context, IReadOnlyList<User> seedUsers)
        {
            var userIds = seedUsers
                .Select(user => user.Id)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            var forbiddenRoleIds = context.Roles
                .Where(role => role.NormalizedName == RoleNames.Admin.ToUpperInvariant()
                               || role.NormalizedName == RoleNames.Employee.ToUpperInvariant()
                               || role.NormalizedName == RoleNames.Student.ToUpperInvariant())
                .Select(role => role.Id)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var forbiddenUserRoles = context.UserRoles
                .Where(userRole => userIds.Contains(userRole.UserId)
                                   && forbiddenRoleIds.Contains(userRole.RoleId))
                .ToList();

            context.UserRoles.RemoveRange(forbiddenUserRoles);
        }

        private static void EnsureSeedCustomerBuyerProfilesAndOrders(SklepDbContext context, IReadOnlyList<User> seedUsers)
        {
            var buyerUsers = seedUsers
                .Where(user => GetSeedCustomerIndex(user.UserName) is <= CustomerBuyerSeedCount)
                .OrderBy(user => user.UserName)
                .ToList();

            if (buyerUsers.Count == 0)
            {
                return;
            }

            var buyerUserIds = buyerUsers
                .Select(user => user.Id)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            var existingBuyerProfileUserIds = context.BuyerProfiles
                .Where(profile => buyerUserIds.Contains(profile.UserId))
                .Select(profile => profile.UserId)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            foreach (var user in buyerUsers.Where(user => !existingBuyerProfileUserIds.Contains(user.Id)))
            {
                var index = GetSeedCustomerIndex(user.UserName);
                if (index is null)
                {
                    continue;
                }

                context.BuyerProfiles.Add(BuildBuyerProfile(user, index.Value, 5000));
            }

            context.SaveChanges();

            var buyerProfilesByUserId = context.BuyerProfiles
                .Include(profile => profile.User)
                .Where(profile => buyerUserIds.Contains(profile.UserId))
                .ToDictionary(profile => profile.UserId, StringComparer.OrdinalIgnoreCase);
            var customerUserIdsWithOrders = context.Orders
                .Where(order => buyerUserIds.Contains(order.UserId))
                .Select(order => order.UserId)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            var courses = context.Courses
                .Include(course => course.Semester)
                .Include(course => course.Subject)
                .Include(course => course.Deliveries)
                    .ThenInclude(delivery => delivery.Lecturers)
                        .ThenInclude(deliveryLecturer => deliveryLecturer.Lecturer)
                            .ThenInclude(lecturer => lecturer!.LecturerTitle)
                .Where(course => course.Status != CourseStatus.Cancelled && course.Status != CourseStatus.Archived)
                .OrderBy(course => course.Id)
                .ToList();

            if (courses.Count == 0)
            {
                return;
            }

            var orders = buyerUsers
                .Where(user => !customerUserIdsWithOrders.Contains(user.Id))
                .Select(user =>
                {
                    var index = GetSeedCustomerIndex(user.UserName) ?? 1;
                    return BuildOrder(
                        user,
                        buyerProfilesByUserId[user.Id],
                        courses,
                        index,
                        "ORD-CUST-2026",
                        10000);
                })
                .ToList();

            if (orders.Count == 0)
            {
                return;
            }

            context.Orders.AddRange(orders);
            context.Payments.AddRange(BuildPayments(orders));
            context.Enrollments.AddRange(BuildEnrollments(orders));
            context.SaveChanges();
        }

        private static HashSet<string> GetUsersWithForbiddenStudentRoles(SklepDbContext context)
        {
            var forbiddenRoleIds = context.Roles
                .Where(role => role.NormalizedName == RoleNames.Admin.ToUpperInvariant()
                               || role.NormalizedName == RoleNames.Employee.ToUpperInvariant()
                               || role.NormalizedName == RoleNames.Customer.ToUpperInvariant())
                .Select(role => role.Id)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            return context.UserRoles
                .Where(userRole => forbiddenRoleIds.Contains(userRole.RoleId))
                .Select(userRole => userRole.UserId)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
        }

        private static void EnsureSeedStudentGroupMembers(SklepDbContext context)
        {
            var studentGroups = context.StudentGroups
                .OrderBy(group => group.Code)
                .ToList();

            if (studentGroups.Count == 0)
            {
                return;
            }

            var seedProfiles = GetSeedStudentProfiles(context);
            if (seedProfiles.Count == 0)
            {
                return;
            }

            var seedUserIds = seedProfiles
                .Select(profile => profile.UserId)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            var seedProfileIds = seedProfiles
                .Select(profile => profile.Id)
                .ToHashSet();
            var existingMembers = context.StudentGroupMembers
                .Where(member => seedUserIds.Contains(member.UserId)
                                 || (member.StudentProfileId.HasValue
                                     && seedProfileIds.Contains(member.StudentProfileId.Value)))
                .ToList();
            var profileByUserId = seedProfiles
                .ToDictionary(profile => profile.UserId, StringComparer.OrdinalIgnoreCase);

            foreach (var member in existingMembers.Where(member => member.StudentProfileId is null))
            {
                if (profileByUserId.TryGetValue(member.UserId, out var profile))
                {
                    member.StudentProfile = profile;
                    member.StudentProfileId = profile.Id;
                }
            }

            var assignedProfileIds = existingMembers
                .Where(member => !member.IsDeleted && member.StudentProfileId.HasValue)
                .Select(member => member.StudentProfileId!.Value)
                .ToHashSet();

            foreach (var profile in seedProfiles.Where(profile => !assignedProfileIds.Contains(profile.Id)))
            {
                var index = GetSeedStudentIndex(profile.User?.UserName) ?? profile.Id;
                var studentGroup = studentGroups[(index - 1) % studentGroups.Count];

                context.StudentGroupMembers.Add(new StudentGroupMember
                {
                    StudentGroup = studentGroup,
                    StudentProfile = profile,
                    User = profile.User,
                    UserId = profile.UserId,
                    IsActive = true,
                    JoinedAt = SeedTimestamp.AddDays(-30 + index % 20),
                    Notes = "Czlonek grupy seed.",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(index),
                    IsDeleted = false
                });

                assignedProfileIds.Add(profile.Id);
            }

            context.SaveChanges();
        }

        private static void EnsureSeedCourseGroupMembers(SklepDbContext context)
        {
            var courseGroups = context.CourseGroups
                .Select(group => new
                {
                    group.Id,
                    group.CourseId,
                    CourseGroupName = group.Name
                })
                .ToList();

            EnsureSeedCustomerEnrollmentsForCourseGroups(context, courseGroups.Select(group => group.CourseId).Distinct().ToList());

            foreach (var courseGroup in courseGroups)
            {
                var studentGroupIds = context.CourseGroupStudentGroups
                    .Where(link => link.CourseGroupId == courseGroup.Id)
                    .Select(link => link.StudentGroupId)
                    .ToList();

                if (studentGroupIds.Count == 0)
                {
                    continue;
                }

                var students = context.StudentGroupMembers
                    .AsNoTracking()
                    .Where(member => studentGroupIds.Contains(member.StudentGroupId) &&
                                     member.IsActive &&
                                     member.StudentProfileId != null)
                    .Select(member => new
                    {
                        StudentProfileId = member.StudentProfileId!.Value,
                        member.UserId
                    })
                    .Distinct()
                    .ToList();

                if (students.Count == 0)
                {
                    continue;
                }

                var existingMembers = context.CourseGroupMembers
                    .IgnoreQueryFilters()
                    .Where(member => member.CourseGroupId == courseGroup.Id &&
                                     member.StudentProfileId != null)
                    .ToList();
                var existingByStudentProfileId = existingMembers
                    .Where(member => member.StudentProfileId.HasValue)
                    .GroupBy(member => member.StudentProfileId!.Value)
                    .ToDictionary(group => group.Key, group => group.First());
                var usersToSync = students
                    .Select(student => student.UserId)
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .ToList();
                var enrollmentsByUserId = context.Enrollments
                    .AsNoTracking()
                    .Where(enrollment => enrollment.CourseId == courseGroup.CourseId &&
                                         usersToSync.Contains(enrollment.UserId))
                    .GroupBy(enrollment => enrollment.UserId)
                    .Select(group => new
                    {
                        UserId = group.Key,
                        EnrollmentId = group
                            .OrderByDescending(enrollment => enrollment.ActivatedAt)
                            .Select(enrollment => (int?)enrollment.Id)
                            .FirstOrDefault()
                    })
                    .ToDictionary(item => item.UserId, item => item.EnrollmentId);

                foreach (var student in students)
                {
                    if (existingByStudentProfileId.TryGetValue(student.StudentProfileId, out var existingMember))
                    {
                        if (existingMember.ExcludedFromStudentGroupSync)
                        {
                            continue;
                        }

                        existingMember.UserId = student.UserId;
                        existingMember.EnrollmentId = enrollmentsByUserId.GetValueOrDefault(student.UserId);
                        existingMember.IsActive = true;
                        existingMember.IsDeleted = false;
                        existingMember.ImportedFromStudentGroup = true;
                        existingMember.Source = CourseGroupMemberSource.StudentGroup;
                        continue;
                    }

                    ContextAddCourseGroupMember(context, courseGroup.Id, student.StudentProfileId, student.UserId,
                        enrollmentsByUserId.GetValueOrDefault(student.UserId));
                }

                EnsureSeedCustomerEnrollmentCourseGroupMembers(context, courseGroup.Id, courseGroup.CourseId);
            }

            context.SaveChanges();
        }

        private static void EnsureSeedCustomerEnrollmentCourseGroupMembers(
            SklepDbContext context,
            int courseGroupId,
            int courseId)
        {
            var customerRoleId = context.Roles
                .Where(role => role.NormalizedName == RoleNames.Customer.ToUpperInvariant())
                .Select(role => role.Id)
                .FirstOrDefault();

            if (string.IsNullOrWhiteSpace(customerRoleId))
            {
                return;
            }

            var customerEnrollments = context.Enrollments
                .AsNoTracking()
                .Where(enrollment => enrollment.CourseId == courseId &&
                                     context.UserRoles.Any(userRole =>
                                         userRole.UserId == enrollment.UserId &&
                                         userRole.RoleId == customerRoleId) &&
                                     !context.StudentProfiles.Any(student =>
                                         student.UserId == enrollment.UserId))
                .Select(enrollment => new
                {
                    enrollment.Id,
                    enrollment.UserId
                })
                .ToList();

            if (customerEnrollments.Count == 0)
            {
                return;
            }

            var enrollmentIds = customerEnrollments
                .Select(enrollment => enrollment.Id)
                .ToList();
            var existingMembersByEnrollmentId = context.CourseGroupMembers
                .IgnoreQueryFilters()
                .Where(member => member.EnrollmentId.HasValue &&
                                 enrollmentIds.Contains(member.EnrollmentId.Value))
                .ToDictionary(member => member.EnrollmentId!.Value);

            foreach (var enrollment in customerEnrollments)
            {
                if (existingMembersByEnrollmentId.TryGetValue(enrollment.Id, out var existingMember))
                {
                    if (existingMember.CourseGroupId != courseGroupId)
                    {
                        continue;
                    }

                    existingMember.StudentProfileId = null;
                    existingMember.UserId = enrollment.UserId;
                    existingMember.IsActive = true;
                    existingMember.IsDeleted = false;
                    existingMember.ImportedFromStudentGroup = false;
                    existingMember.ExcludedFromStudentGroupSync = false;
                    existingMember.ExcludedFromEnrollmentSync = false;
                    existingMember.Source = CourseGroupMemberSource.Enrollment;
                    continue;
                }

                context.CourseGroupMembers.Add(new CourseGroupMember
                {
                    CourseGroupId = courseGroupId,
                    StudentProfileId = null,
                    UserId = enrollment.UserId,
                    EnrollmentId = enrollment.Id,
                    IsActive = true,
                    ImportedFromStudentGroup = false,
                    ExcludedFromStudentGroupSync = false,
                    ExcludedFromEnrollmentSync = false,
                    Source = CourseGroupMemberSource.Enrollment,
                    IsDeleted = false
                });
            }
        }

        private static void EnsureSeedCustomerEnrollmentsForCourseGroups(
            SklepDbContext context,
            IReadOnlyList<int> courseIdsWithGroups)
        {
            if (courseIdsWithGroups.Count == 0)
            {
                return;
            }

            var customerUsers = GetSeedCustomerUsers(context)
                .Where(user => GetSeedCustomerIndex(user.UserName) is <= CustomerBuyerSeedCount)
                .OrderBy(user => user.UserName)
                .ToList();

            if (customerUsers.Count == 0)
            {
                return;
            }

            var customerUserIds = customerUsers
                .Select(user => user.Id)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            var buyerProfilesByUserId = context.BuyerProfiles
                .Where(profile => customerUserIds.Contains(profile.UserId))
                .ToDictionary(profile => profile.UserId, StringComparer.OrdinalIgnoreCase);
            var coursesById = context.Courses
                .Include(course => course.Semester)
                .Include(course => course.Subject)
                .Include(course => course.Deliveries)
                    .ThenInclude(delivery => delivery.Lecturers)
                        .ThenInclude(deliveryLecturer => deliveryLecturer.Lecturer)
                            .ThenInclude(lecturer => lecturer!.LecturerTitle)
                .Where(course => courseIdsWithGroups.Contains(course.Id))
                .ToDictionary(course => course.Id);
            var existingEnrollmentPairs = context.Enrollments
                .Where(enrollment => customerUserIds.Contains(enrollment.UserId) &&
                                     courseIdsWithGroups.Contains(enrollment.CourseId))
                .Select(enrollment => new
                {
                    enrollment.UserId,
                    enrollment.CourseId
                })
                .ToList()
                .Select(item => $"{item.UserId}|{item.CourseId}")
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
            var existingOrderNumbers = context.Orders
                .Where(order => order.OrderNumber.StartsWith("ORD-CUST-GRP-2026-"))
                .Select(order => order.OrderNumber)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var ordersToAdd = new List<Order>();
            for (var index = 0; index < customerUsers.Count; index++)
            {
                var user = customerUsers[index];
                if (!buyerProfilesByUserId.TryGetValue(user.Id, out var buyerProfile))
                {
                    continue;
                }

                var courseId = courseIdsWithGroups[index % courseIdsWithGroups.Count];
                if (!coursesById.TryGetValue(courseId, out var course))
                {
                    continue;
                }

                var enrollmentKey = $"{user.Id}|{courseId}";
                if (existingEnrollmentPairs.Contains(enrollmentKey))
                {
                    continue;
                }

                var orderNumber = $"ORD-CUST-GRP-2026-{index + 1:D4}";
                if (existingOrderNumbers.Contains(orderNumber))
                {
                    continue;
                }

                var order = BuildOrder(
                    user,
                    buyerProfile,
                    [course],
                    index + 1,
                    "ORD-CUST-GRP-2026",
                    0);
                order.OrderNumber = orderNumber;
                ordersToAdd.Add(order);
                existingEnrollmentPairs.Add(enrollmentKey);
                existingOrderNumbers.Add(orderNumber);
            }

            if (ordersToAdd.Count == 0)
            {
                return;
            }

            context.Orders.AddRange(ordersToAdd);
            context.Payments.AddRange(BuildPayments(ordersToAdd));
            context.Enrollments.AddRange(BuildEnrollments(ordersToAdd));
            context.SaveChanges();
        }

        private static void ContextAddCourseGroupMember(
            SklepDbContext context,
            int courseGroupId,
            int studentProfileId,
            string userId,
            int? enrollmentId)
        {
            context.CourseGroupMembers.Add(new CourseGroupMember
            {
                CourseGroupId = courseGroupId,
                StudentProfileId = studentProfileId,
                UserId = userId,
                EnrollmentId = enrollmentId,
                IsActive = true,
                ImportedFromStudentGroup = true,
                ExcludedFromStudentGroupSync = false,
                ExcludedFromEnrollmentSync = false,
                Source = CourseGroupMemberSource.StudentGroup,
                IsDeleted = false
            });
        }

        private static List<StudentProfile> GetSeedStudentProfiles(SklepDbContext context)
        {
            var normalizedNames = BuildSeedStudentNormalizedUserNames();

            return context.StudentProfiles
                .Include(profile => profile.User)
                .Where(profile => profile.User != null
                                  && profile.User.NormalizedUserName != null
                                  && normalizedNames.Contains(profile.User.NormalizedUserName))
                .OrderBy(profile => profile.StudentNumber)
                .ToList();
        }

        private static HashSet<string> BuildSeedStudentNormalizedUserNames()
        {
            var names = Enumerable.Range(1, StudentSeedCount)
                .Select(index => BuildSeedStudentUserName(index).ToUpperInvariant())
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            foreach (var legacyName in Enumerable.Range(1, StudentSeedCount)
                         .Select(index => BuildLegacySeedStudentUserName(index).ToUpperInvariant()))
            {
                names.Add(legacyName);
            }

            return names;
        }

        private static HashSet<string> BuildSeedCustomerNormalizedUserNames()
        {
            return Enumerable.Range(1, CustomerSeedCount)
                .Select(index => BuildSeedCustomerUserName(index).ToUpperInvariant())
                .ToHashSet(StringComparer.OrdinalIgnoreCase);
        }

        private static string BuildSeedStudentUserName(int index)
        {
            return BuildSeedStudentInstitutionalEmail(index);
        }

        private static string BuildLegacySeedStudentUserName(int index)
        {
            return $"student{index:D3}";
        }

        private static string BuildSeedStudentInstitutionalEmail(int index)
        {
            return $"{BuildLegacySeedStudentUserName(index)}@seed.local.pl";
        }

        private static string BuildSeedStudentContactEmail(int index)
        {
            return $"{BuildLegacySeedStudentUserName(index)}.kontakt@seed.local.pl";
        }

        private static string BuildSeedCustomerUserName(int index)
        {
            return $"customer{index:D3}";
        }

        private static int? GetSeedStudentIndex(string? userName)
        {
            if (string.IsNullOrWhiteSpace(userName))
            {
                return null;
            }

            var normalizedUserName = userName.Trim();
            var atIndex = normalizedUserName.IndexOf('@');
            if (atIndex >= 0)
            {
                normalizedUserName = normalizedUserName[..atIndex];
            }

            if (!normalizedUserName.StartsWith("student", StringComparison.OrdinalIgnoreCase) ||
                !int.TryParse(normalizedUserName[7..], out var index))
            {
                return null;
            }

            return index is >= 1 and <= StudentSeedCount ? index : null;
        }

        private static int? GetSeedCustomerIndex(string? userName)
        {
            if (string.IsNullOrWhiteSpace(userName) ||
                !userName.StartsWith("customer", StringComparison.OrdinalIgnoreCase) ||
                !int.TryParse(userName[8..], out var index))
            {
                return null;
            }

            return index is >= 1 and <= CustomerSeedCount ? index : null;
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

        private static List<DeliveryMode> BuildDeliveryModes()
        {
            return new List<DeliveryMode>
            {
                new()
                {
                    Name = "Stacjonarnie",
                    CreateDatetimeAt = SeedTimestamp,
                    IsDeleted = false
                },
                new()
                {
                    Name = "Online",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(1),
                    IsDeleted = false
                },
                new()
                {
                    Name = "Hybrydowo",
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(2),
                    IsDeleted = false
                }
            };
        }

        private static void EnsureDeliveryModeSeedData(SklepDbContext context)
        {
            var existingNames = context.DeliveryModes
                .IgnoreQueryFilters()
                .Select(item => item.Name)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var missingModes = BuildDeliveryModes()
                .Where(item => !existingNames.Contains(item.Name))
                .ToList();

            if (missingModes.Count == 0)
            {
                return;
            }

            context.DeliveryModes.AddRange(missingModes);
            context.SaveChanges();
        }

        private static List<Room> BuildRooms()
        {
            var physicalRooms = Enumerable.Range(1, 30)
                .Select(index =>
                {
                    var roomName = $"C{index:D3}";

                    return new Room
                    {
                        Name = roomName,
                        Capacity = index % 6 switch
                        {
                            0 => 60,
                            1 => 24,
                            2 => 30,
                            3 => 36,
                            4 => 42,
                            _ => 48
                        },
                        IsOnline = false,
                        IsComputerRoom = roomName is "C005" or "C007" or "C017" or "C025",
                        AllowsConcurrentMeetings = false,
                        IsActive = true,
                        SortOrder = index,
                        CreateDatetimeAt = SeedTimestamp.AddMinutes(index),
                        IsDeleted = false
                    };
                });

            var onlineRooms = new[]
            {
                new Room
                {
                    Name = "Clouda",
                    Capacity = 1000,
                    IsOnline = true,
                    IsComputerRoom = false,
                    AllowsConcurrentMeetings = true,
                    IsActive = true,
                    SortOrder = 31,
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(31),
                    IsDeleted = false
                },
                new Room
                {
                    Name = "Konferencja",
                    Capacity = 1000,
                    IsOnline = true,
                    IsComputerRoom = false,
                    AllowsConcurrentMeetings = true,
                    IsActive = true,
                    SortOrder = 32,
                    CreateDatetimeAt = SeedTimestamp.AddMinutes(32),
                    IsDeleted = false
                }
            };

            return physicalRooms.Concat(onlineRooms).ToList();
        }

        private static void EnsureRoomSeedData(SklepDbContext context)
        {
            var existingNames = context.Rooms
                .IgnoreQueryFilters()
                .Select(item => item.Name)
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var missingRooms = BuildRooms()
                .Where(item => !existingNames.Contains(item.Name))
                .ToList();

            if (missingRooms.Count == 0)
            {
                return;
            }

            context.Rooms.AddRange(missingRooms);
            context.SaveChanges();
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
            IReadOnlyList<Lecturer> lecturers,
            IReadOnlyList<DeliveryMode> deliveryModes)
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
                        DefaultDeliveryMode = GetDeliveryMode(deliveryModes, index),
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

        private static IReadOnlyList<Course> GetCustomerSeedCourses(IReadOnlyList<Course> courses)
        {
            var courseGroupSeedCourses = courses
                .Where(course => course.Status is not CourseStatus.Cancelled and not CourseStatus.Archived)
                .Take(18)
                .ToList();

            return courseGroupSeedCourses.Count > 0 ? courseGroupSeedCourses : courses;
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
                    RequiresComputerRoom = form.Name is "Laboratorium" || (form.Name is "Warsztat" && subjectIndex % 2 == 0),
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
                LessonHourConstants.ToLessonHours(delivery.DurationMinutes)
                * (delivery.CourseDeliveryForm?.HourlyRate ?? 0m));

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

        private static List<User> BuildUsers(int count)
        {
            var passwordHasher = new PasswordHasher<User>();

            return Enumerable.Range(1, count)
                .Select(index => BuildSeedStudentUser(index, passwordHasher))
                .ToList();
        }

        private static List<User> BuildCustomerUsers(int count)
        {
            var passwordHasher = new PasswordHasher<User>();

            return Enumerable.Range(1, count)
                .Select(index => BuildSeedCustomerUser(index, passwordHasher))
                .ToList();
        }

        private static User BuildSeedStudentUser(int index, PasswordHasher<User> passwordHasher)
        {
            var userName = BuildSeedStudentUserName(index);
            var email = BuildSeedStudentInstitutionalEmail(index);
            var user = new User
            {
                Id = Guid.NewGuid().ToString(),
                UserName = userName,
                NormalizedUserName = userName.ToUpperInvariant(),
                Email = email,
                NormalizedEmail = email.ToUpperInvariant(),
                EmailConfirmed = true,
                SecurityStamp = Guid.NewGuid().ToString("N"),
                ConcurrencyStamp = Guid.NewGuid().ToString(),
                IsActive = true,
                LastLoginAt = SeedTimestamp.AddDays(-index),
                CreateDatetimeAt = SeedTimestamp.AddMinutes(index * 2),
                IsDeleted = false
            };

            user.PasswordHash = passwordHasher.HashPassword(user, SeedStudentPassword);

            return user;
        }

        private static void ApplySeedStudentUserIdentity(User user, int index)
        {
            var institutionalEmail = BuildSeedStudentInstitutionalEmail(index);

            user.UserName = institutionalEmail;
            user.NormalizedUserName = institutionalEmail.ToUpperInvariant();
            user.Email = institutionalEmail;
            user.NormalizedEmail = institutionalEmail.ToUpperInvariant();
            user.EmailConfirmed = true;
            user.IsActive = true;
            user.IsDeleted = false;
        }

        private static User BuildSeedCustomerUser(int index, PasswordHasher<User> passwordHasher)
        {
            var userName = BuildSeedCustomerUserName(index);
            var email = $"{userName}@seed.local";
            var user = new User
            {
                Id = Guid.NewGuid().ToString(),
                UserName = userName,
                NormalizedUserName = userName.ToUpperInvariant(),
                Email = email,
                NormalizedEmail = email.ToUpperInvariant(),
                EmailConfirmed = true,
                SecurityStamp = Guid.NewGuid().ToString("N"),
                ConcurrencyStamp = Guid.NewGuid().ToString(),
                IsActive = true,
                LastLoginAt = SeedTimestamp.AddDays(-index),
                CreateDatetimeAt = SeedTimestamp.AddMinutes(index * 2),
                IsDeleted = false
            };

            user.PasswordHash = passwordHasher.HashPassword(user, SeedCustomerPassword);

            return user;
        }

        private static List<StudentProfile> BuildStudentProfiles(IReadOnlyList<User> users)
        {
            return users
                .Select((user, index) => BuildStudentProfile(user, index + 1))
                .ToList();
        }

        private static StudentProfile BuildStudentProfile(User user, int index)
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
            var currentSemesterNumber = ((index - 1) % 6) + 1;

            return new StudentProfile
            {
                User = user,
                UserId = user.Id,
                StudentNumber = $"STU-2026-{index:D4}",
                FirstName = firstNames[(index - 1) % firstNames.Length],
                MiddleName = index % 4 == 0 ? "Maria" : string.Empty,
                LastName = $"{lastNames[(index - 1) % lastNames.Length]}-{index:D3}",
                Pesel = $"990101{index:D5}"[..11],
                BirthDate = new DateOnly(1998 + index % 8, (index % 12) + 1, (index % 27) + 1),
                ContactPhoneNumber = $"+48500{index:D6}"[..12],
                ContactEmail = BuildSeedStudentContactEmail(index),
                InstitutionalEmail = user.Email ?? BuildSeedStudentInstitutionalEmail(index),
                StudyMode = index % 3 == 0 ? StudyMode.Online : StudyMode.Stationary,
                Status = StudentStatus.Active,
                CurrentSemesterNumber = currentSemesterNumber,
                Notes = "Student seed.",
                CreateDatetimeAt = SeedTimestamp.AddMinutes(index * 3),
                IsDeleted = false
            };
        }

        private static void ApplySeedStudentProfileEmails(StudentProfile profile, User user, int index)
        {
            profile.InstitutionalEmail = user.Email ?? BuildSeedStudentInstitutionalEmail(index);
            profile.ContactEmail = BuildSeedStudentContactEmail(index);
        }

        private static List<UserRole> BuildStudentUserRoles(IReadOnlyList<User> users, Role studentRole)
        {
            return users
                .Select(user => new UserRole
                {
                    UserId = user.Id,
                    RoleId = studentRole.Id
                })
                .ToList();
        }

        private static List<UserRole> BuildCustomerUserRoles(IReadOnlyList<User> users, Role customerRole)
        {
            return users
                .Select(user => new UserRole
                {
                    UserId = user.Id,
                    RoleId = customerRole.Id
                })
                .ToList();
        }

        private static List<BuyerProfile> BuildBuyerProfiles(IReadOnlyList<User> users, int seedOffset = 0)
        {
            return Enumerable.Range(1, users.Count)
                .Select(index => BuildBuyerProfile(users[index - 1], index, seedOffset))
                .ToList();
        }

        private static BuyerProfile BuildBuyerProfile(User user, int index, int seedOffset = 0)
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
            var valueIndex = seedOffset + index;

            return new BuyerProfile
            {
                User = user,
                UserId = user.Id,
                FirstName = firstNames[(index - 1) % firstNames.Length],
                MiddleName = index % 4 == 0 ? "Maria" : string.Empty,
                LastName = $"{lastNames[(index - 1) % lastNames.Length]}-{valueIndex:D4}",
                Pesel = $"880101{valueIndex:D5}"[..11],
                Gender = index % 2 == 0 ? Gender.Female : Gender.Male,
                BirthDate = new DateOnly(1988 + index % 12, (index % 12) + 1, (index % 27) + 1),
                ContactPhoneNumber = $"+485{valueIndex:D9}"[..12],
                ContactEmail = user.Email ?? string.Empty,
                IdentityDocumentType = (IdentityDocumentType)(index % 5),
                IdentityDocumentNumber = $"DOC-{valueIndex:D6}",
                Country = "Polska",
                City = $"Miasto {((index - 1) % 15) + 1}",
                Street = $"Ulica {(index - 1) % 20 + 1}",
                HouseNumber = $"{(index - 1) % 40 + 1}",
                ApartmentNumber = index % 3 == 0 ? $"{(index - 1) % 12 + 1}" : string.Empty,
                PostalCode = $"{10 + (index - 1) % 80:D2}-{100 + (index - 1) % 900:D3}",
                PostOffice = $"Poczta {((index - 1) % 10) + 1}",
                CreateDatetimeAt = SeedTimestamp.AddMinutes(index * 3),
                IsDeleted = false
            };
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
            IReadOnlyList<StudentProfile> studentProfiles)
        {
            return studentProfiles
                .Select((studentProfile, index) => new StudentGroupMember
                {
                    StudentGroup = studentGroups[index % studentGroups.Count],
                    StudentProfile = studentProfile,
                    User = studentProfile.User,
                    UserId = studentProfile.UserId,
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
            IReadOnlyList<BuyerProfile> buyerProfiles,
            int seedOffset = 0)
        {
            return Enumerable.Range(1, users.Count)
                .Select(index => new Address
                {
                    User = users[index - 1],
                    UserId = users[index - 1].Id,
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
            IReadOnlyList<Course> courses,
            string orderNumberPrefix = "ORD-2026",
            int seedOffset = 0)
        {
            var activeCourses = courses
                .Where(course => course.Status is not CourseStatus.Cancelled and not CourseStatus.Archived)
                .ToList();

            return Enumerable.Range(1, users.Count)
                .Select(index => BuildOrder(
                    users[index - 1],
                    buyerProfiles[index - 1],
                    activeCourses,
                    index,
                    orderNumberPrefix,
                    seedOffset))
                .ToList();
        }

        private static Order BuildOrder(
            User user,
            BuyerProfile buyerProfile,
            IReadOnlyList<Course> activeCourses,
            int index,
            string orderNumberPrefix,
            int seedOffset = 0)
        {
            var valueIndex = seedOffset + index;
            var course = activeCourses[(valueIndex * 11) % activeCourses.Count];
            var lecturer = course.Deliveries
                .OrderBy(item => item.SortOrder)
                .Select(item => GetPrimaryDeliveryLecturer(item))
                .FirstOrDefault();
            var subtotal = course.Price;
            var discount = index % 5 == 0 ? 50m : 0m;
            var paidAt = SeedTimestamp.AddDays(-(index % 9));

            var order = new Order
            {
                OrderNumber = $"{orderNumberPrefix}-{index:D4}",
                User = user,
                UserId = user.Id,
                BuyerProfile = buyerProfile,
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
                DeliveryModeSnapshot = course.DefaultDeliveryMode?.Name ?? string.Empty,
                StartDateSnapshot = course.StartDate,
                EndDateSnapshot = course.EndDate,
                CreateDatetimeAt = SeedTimestamp.AddDays(index).AddMinutes(5),
                IsDeleted = false
            });

            return order;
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
                    var studentProfiles = studentGroupMembers
                        .Where(member => linkedStudentGroups.Contains(member.StudentGroup!))
                        .Select(member => member.StudentProfile)
                        .Where(studentProfile => studentProfile is not null)
                        .Select(studentProfile => studentProfile!)
                        .DistinctBy(studentProfile => studentProfile.UserId)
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

                    group.Members = studentProfiles
                        .Select((studentProfile, memberIndex) => new CourseGroupMember
                        {
                            CourseGroup = group,
                            StudentProfile = studentProfile,
                            User = studentProfile.User,
                            UserId = studentProfile.UserId,
                            Enrollment = enrollments.FirstOrDefault(enrollment =>
                                (enrollment.UserId == studentProfile.UserId || enrollment.User == studentProfile.User)
                                && enrollment.Course == course),
                            IsActive = true,
                            ImportedFromStudentGroup = true,
                            ExcludedFromStudentGroupSync = false,
                            ExcludedFromEnrollmentSync = false,
                            Source = CourseGroupMemberSource.StudentGroup,
                            CreateDatetimeAt = SeedTimestamp.AddDays(index).AddMinutes(memberIndex + 5),
                            IsDeleted = false
                        })
                        .ToList();

                    return group;
                })
                .ToList();
        }

        private static List<CourseMeeting> BuildCourseMeetings(
            IReadOnlyList<Course> courses,
            IReadOnlyList<Room> rooms)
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
                    var room = GetSeedRoom(course, delivery, rooms, index);

                    return new CourseMeeting
                    {
                        Course = course,
                        CourseDelivery = delivery,
                        Room = room,
                        Lecturer = GetPrimaryDeliveryLecturer(delivery)!,
                        StartAt = startAt,
                        EndAt = startAt.AddMinutes(90),
                        DeliveryMode = course.DefaultDeliveryMode,
                        Status = index % 6 == 0 ? CourseMeetingStatus.Completed : CourseMeetingStatus.Scheduled,
                        CancellationReason = string.Empty,
                        ChangeReason = string.Empty,
                        Topic = $"Zajecia {index + 1} dla {course.Code}",
                        Notes = $"Automatycznie wygenerowane spotkanie dla kursu {course.Code}.",
                        CreateDatetimeAt = course.CreateDatetimeAt.AddHours(6),
                        IsDeleted = false
                    };
                })
                .ToList();
        }

        private static Room GetSeedRoom(
            Course course,
            CourseDelivery delivery,
            IReadOnlyList<Room> rooms,
            int index)
        {
            if (string.Equals(course.DefaultDeliveryMode?.Name, "Online", StringComparison.OrdinalIgnoreCase))
            {
                var onlineRoomName = string.Equals(delivery.CourseDeliveryForm?.Name, "Wyklad", StringComparison.OrdinalIgnoreCase)
                    ? "Clouda"
                    : "Konferencja";

                return rooms.First(room => string.Equals(room.Name, onlineRoomName, StringComparison.OrdinalIgnoreCase));
            }

            var candidateRooms = rooms
                .Where(room => room is { IsOnline: false, IsActive: true })
                .Where(room => delivery.SubjectDelivery?.RequiresComputerRoom != true || room.IsComputerRoom)
                .OrderBy(room => room.SortOrder)
                .ToList();

            if (candidateRooms.Count == 0)
            {
                candidateRooms = rooms
                    .Where(room => room is { IsOnline: false, IsActive: true })
                    .OrderBy(room => room.SortOrder)
                    .ToList();
            }

            return candidateRooms[index % candidateRooms.Count];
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

        private static DeliveryMode GetDeliveryMode(IReadOnlyList<DeliveryMode> deliveryModes, int index)
        {
            var deliveryModeName = (index % 3) switch
            {
                0 => "Online",
                1 => "Stacjonarnie",
                _ => "Hybrydowo"
            };

            return deliveryModes.First(item =>
                string.Equals(item.Name, deliveryModeName, StringComparison.OrdinalIgnoreCase));
        }

    }
}
