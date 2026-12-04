using System.Linq.Expressions;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Audit;
using Sklep.Data.Data.Security;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Context;

namespace Sklep.Data.Data;

public class SklepDbContext : IdentityDbContext<User, Role, string, IdentityUserClaim<string>, UserRole, IdentityUserLogin<string>, IdentityRoleClaim<string>, IdentityUserToken<string>>
{
    private static readonly HashSet<string> SensitiveAuditProperties =
    [
        nameof(IAuditableEntity.CreateDatetimeAt),
        nameof(IAuditableEntity.CreatedByUserId),
        nameof(IAuditableEntity.EditDatetimeAt),
        nameof(IAuditableEntity.EditedByUserId),
        nameof(IAuditableEntity.DeleteDatetimeAt),
        nameof(IAuditableEntity.DeletedByUserId),
        nameof(IdentityUser.PasswordHash),
        nameof(IdentityUser.SecurityStamp),
        nameof(IdentityUser.ConcurrencyStamp),
        nameof(IdentityUser.NormalizedEmail),
        nameof(IdentityUser.NormalizedUserName),
        nameof(IdentityUser.TwoFactorEnabled),
        nameof(IdentityUser.PhoneNumberConfirmed),
        nameof(IdentityUser.AccessFailedCount),
        nameof(IdentityUser.LockoutEnabled),
        nameof(IdentityUser.LockoutEnd),
        nameof(IdentityUserToken<string>.Value),
        nameof(User.LastLoginAt)
    ];

    private readonly ICurrentUserContext? _currentUserContext;

    public SklepDbContext(DbContextOptions<SklepDbContext> options, ICurrentUserContext? currentUserContext = null)
        : base(options)
    {
        _currentUserContext = currentUserContext;
    }

    public DbSet<Subject> Subjects => Set<Subject>();
    public DbSet<SubjectDelivery> SubjectDeliveries => Set<SubjectDelivery>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<CourseDeliveryForm> CourseDeliveryForms => Set<CourseDeliveryForm>();
    public DbSet<DeliveryMode> DeliveryModes => Set<DeliveryMode>();
    public DbSet<University> Universities => Set<University>();
    public DbSet<FieldOfStudy> FieldOfStudies => Set<FieldOfStudy>();
    public DbSet<StudyLanguage> StudyLanguages => Set<StudyLanguage>();
    public DbSet<StudyType> StudyTypes => Set<StudyType>();
    public DbSet<Faculty> Faculties => Set<Faculty>();
    public DbSet<Specialization> Specializations => Set<Specialization>();
    public DbSet<StudyPlanSpecialization> StudyPlanSpecializations => Set<StudyPlanSpecialization>();
    public DbSet<ScheduleWeekType> ScheduleWeekTypes => Set<ScheduleWeekType>();
    public DbSet<Room> Rooms => Set<Room>();
    public DbSet<ScheduleHoliday> ScheduleHolidays => Set<ScheduleHoliday>();
    public DbSet<ScheduleStandardBlock> ScheduleStandardBlocks => Set<ScheduleStandardBlock>();
    public DbSet<TimeGrid> TimeGrids => Set<TimeGrid>();
    public DbSet<TimeGridSemesterRange> TimeGridSemesterRanges => Set<TimeGridSemesterRange>();
    public DbSet<CourseDelivery> CourseDeliveries => Set<CourseDelivery>();
    public DbSet<CourseDeliveryLecturer> CourseDeliveryLecturers => Set<CourseDeliveryLecturer>();
    public DbSet<CourseMeeting> CourseMeetings => Set<CourseMeeting>();
    public DbSet<CourseMeetingAttendance> CourseMeetingAttendances => Set<CourseMeetingAttendance>();
    public DbSet<CourseGradeComponent> CourseGradeComponents => Set<CourseGradeComponent>();
    public DbSet<CourseGradeEntry> CourseGradeEntries => Set<CourseGradeEntry>();
    public DbSet<CourseFinalGrade> CourseFinalGrades => Set<CourseFinalGrade>();
    public DbSet<CourseTask> CourseTasks => Set<CourseTask>();
    public DbSet<CourseTaskSubmission> CourseTaskSubmissions => Set<CourseTaskSubmission>();
    public DbSet<CourseTaskSubmissionAttachment> CourseTaskSubmissionAttachments =>
        Set<CourseTaskSubmissionAttachment>();
    public DbSet<CourseTest> CourseTests => Set<CourseTest>();
    public DbSet<CourseDeliveryMaterialFolder> CourseDeliveryMaterialFolders => Set<CourseDeliveryMaterialFolder>();
    public DbSet<CourseDeliveryMaterial> CourseDeliveryMaterials => Set<CourseDeliveryMaterial>();
    public DbSet<CourseImageLibraryItem> CourseImageLibraryItems => Set<CourseImageLibraryItem>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<JobPosition> JobPositions => Set<JobPosition>();
    public DbSet<PortalFunction> PortalFunctions => Set<PortalFunction>();
    public DbSet<WorkerPortalFunction> WorkerPortalFunctions => Set<WorkerPortalFunction>();
    public DbSet<PortalAnnouncement> PortalAnnouncements => Set<PortalAnnouncement>();
    public DbSet<PortalAnnouncementRead> PortalAnnouncementReads => Set<PortalAnnouncementRead>();
    public DbSet<PortalNewsArticle> PortalNewsArticles => Set<PortalNewsArticle>();
    public DbSet<PortalNotification> PortalNotifications => Set<PortalNotification>();
    public DbSet<Worker> Workers => Set<Worker>();
    public DbSet<Lecturer> Lecturers => Set<Lecturer>();
    public DbSet<LecturerTitle> LecturerTitles => Set<LecturerTitle>();
    public DbSet<Semester> Semesters => Set<Semester>();
    public DbSet<BuyerProfile> BuyerProfiles => Set<BuyerProfile>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<InvoiceLine> InvoiceLines => Set<InvoiceLine>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();
    public DbSet<StudentProfile> StudentProfiles => Set<StudentProfile>();
    public DbSet<StudentGroup> StudentGroups => Set<StudentGroup>();
    public DbSet<StudentGroupMember> StudentGroupMembers => Set<StudentGroupMember>();
    public DbSet<CourseGroup> CourseGroups => Set<CourseGroup>();
    public DbSet<CourseGroupStudentGroup> CourseGroupStudentGroups => Set<CourseGroupStudentGroup>();
    public DbSet<CourseGroupMember> CourseGroupMembers => Set<CourseGroupMember>();
    public DbSet<StudyPlan> StudyPlans => Set<StudyPlan>();
    public DbSet<StudyPlanSemester> StudyPlanSemesters => Set<StudyPlanSemester>();
    public DbSet<StudyPlanItem> StudyPlanItems => Set<StudyPlanItem>();
    public DbSet<StudyPlanItemHour> StudyPlanItemHours => Set<StudyPlanItemHour>();
    public DbSet<StudyPlanUnlockRule> StudyPlanUnlockRules => Set<StudyPlanUnlockRule>();
    public DbSet<StudentStudyPlan> StudentStudyPlans => Set<StudentStudyPlan>();
    public DbSet<StudyPlanTuitionRate> StudyPlanTuitionRates => Set<StudyPlanTuitionRate>();
    public DbSet<StudentBillingAgreement> StudentBillingAgreements => Set<StudentBillingAgreement>();
    public DbSet<StudentCharge> StudentCharges => Set<StudentCharge>();
    public DbSet<TuitionDiscountRequest> TuitionDiscountRequests => Set<TuitionDiscountRequest>();
    public DbSet<SystemParameter> SystemParameters => Set<SystemParameter>();
    public DbSet<SyllabusSectionDefinition> SyllabusSectionDefinitions => Set<SyllabusSectionDefinition>();
    public DbSet<GradingScaleBand> GradingScaleBands => Set<GradingScaleBand>();
    public DbSet<SyllabusDefaultRule> SyllabusDefaultRules => Set<SyllabusDefaultRule>();
    public DbSet<CourseSyllabus> CourseSyllabi => Set<CourseSyllabus>();
    public DbSet<CourseSyllabusSection> CourseSyllabusSections => Set<CourseSyllabusSection>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<SecurityLog> SecurityLogs => Set<SecurityLog>();
    public DbSet<MobileLoginTicket> MobileLoginTickets => Set<MobileLoginTicket>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    public override int SaveChanges()
    {
        return SaveChangesAsync().GetAwaiter().GetResult();
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        return SaveChangesAsync(acceptAllChangesOnSuccess).GetAwaiter().GetResult();
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return SaveChangesAsync(true, cancellationToken);
    }

    public override async Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        ChangeTracker.DetectChanges();

        var utcNow = DateTime.UtcNow;
        var actorUserId = _currentUserContext?.UserId;
        var actorEmail = _currentUserContext?.Email;
        var hasActiveTransaction = Database.CurrentTransaction is not null;

        if (hasActiveTransaction)
        {
            var auditEntries = PrepareAuditEntries(utcNow, actorUserId);
            var result = await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
            await PersistAuditEntriesAsync(auditEntries, utcNow, actorUserId, actorEmail, cancellationToken);
            return result;
        }

        await using var transaction = await Database.BeginTransactionAsync(cancellationToken);

        try
        {
            var auditEntries = PrepareAuditEntries(utcNow, actorUserId);
            var result = await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
            await PersistAuditEntriesAsync(auditEntries, utcNow, actorUserId, actorEmail, cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return result;
        }
        catch
        {
            await transaction.RollbackAsync(cancellationToken);
            throw;
        }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Course>()
            .Property(course => course.Price)
            .HasPrecision(10, 2);

        modelBuilder.Entity<CourseDeliveryForm>()
            .Property(form => form.HourlyRate)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Subject>()
            .Property(subject => subject.SuggestedPrice)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Order>()
            .Property(order => order.SubtotalAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Order>()
            .Property(order => order.DiscountAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Order>()
            .Property(order => order.TotalAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<OrderItem>()
            .Property(orderItem => orderItem.UnitPrice)
            .HasPrecision(10, 2);

        modelBuilder.Entity<OrderItem>()
            .Property(orderItem => orderItem.LineTotal)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Payment>()
            .Property(payment => payment.Amount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<StudyPlanTuitionRate>()
            .Property(rate => rate.MonthlyGrossAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<StudentCharge>()
            .Property(charge => charge.BaseAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<StudentCharge>()
            .Property(charge => charge.DiscountValue)
            .HasPrecision(10, 2);

        modelBuilder.Entity<StudentCharge>()
            .Property(charge => charge.FinalAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<TuitionDiscountRequest>()
            .Property(request => request.RequestedValue)
            .HasPrecision(10, 2);

        modelBuilder.Entity<TuitionDiscountRequest>()
            .Property(request => request.ApprovedValue)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.NetAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.VatAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.GrossAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.VatRate)
            .HasPrecision(5, 2);

        modelBuilder.Entity<InvoiceLine>()
            .Property(line => line.UnitNetAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<InvoiceLine>()
            .Property(line => line.UnitGrossAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<InvoiceLine>()
            .Property(line => line.LineNetAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<InvoiceLine>()
            .Property(line => line.LineVatAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<InvoiceLine>()
            .Property(line => line.LineGrossAmount)
            .HasPrecision(10, 2);

        modelBuilder.Entity<InvoiceLine>()
            .Property(line => line.VatRate)
            .HasPrecision(5, 2);

        modelBuilder.Entity<Enrollment>()
            .Property(enrollment => enrollment.ProgressPercentage)
            .HasPrecision(5, 2);

        modelBuilder.Entity<SystemParameter>()
            .Property(parameter => parameter.Key)
            .HasMaxLength(128);

        modelBuilder.Entity<SystemParameter>()
            .Property(parameter => parameter.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<MobileLoginTicket>()
            .Property(ticket => ticket.CodeHash)
            .HasMaxLength(128);

        modelBuilder.Entity<MobileLoginTicket>()
            .Property(ticket => ticket.UserId)
            .HasMaxLength(450);

        modelBuilder.Entity<MobileLoginTicket>()
            .Property(ticket => ticket.State)
            .HasMaxLength(256);

        modelBuilder.Entity<MobileLoginTicket>()
            .Property(ticket => ticket.CodeChallenge)
            .HasMaxLength(128);

        modelBuilder.Entity<MobileLoginTicket>()
            .Property(ticket => ticket.RedirectUri)
            .HasMaxLength(2048);

        modelBuilder.Entity<MobileLoginTicket>()
            .HasIndex(ticket => ticket.CodeHash)
            .IsUnique();

        modelBuilder.Entity<MobileLoginTicket>()
            .HasIndex(ticket => new { ticket.UserId, ticket.ExpiresAtUtc });

        modelBuilder.Entity<RefreshToken>()
            .Property(token => token.TokenHash)
            .HasMaxLength(128);

        modelBuilder.Entity<RefreshToken>()
            .Property(token => token.UserId)
            .HasMaxLength(450);

        modelBuilder.Entity<RefreshToken>()
            .HasIndex(token => token.TokenHash)
            .IsUnique();

        modelBuilder.Entity<RefreshToken>()
            .HasIndex(token => new { token.UserId, token.RevokedAtUtc, token.ExpiresAtUtc });

        modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.StudentNumber)
            .HasMaxLength(64);

        modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.FirstName)
            .HasMaxLength(128);

        modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.MiddleName)
            .HasMaxLength(128);

        modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.LastName)
            .HasMaxLength(128);

        modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.InstitutionalEmail)
            .HasMaxLength(200);

        modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.InstitutionalAccountAzureObjectId)
            .HasMaxLength(64);

        modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.InstitutionalAccountLastProvisioningError)
            .HasMaxLength(2000);

        modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.InstitutionalAccountPendingPasswordProtected)
            .HasMaxLength(2000);

        modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.PortalCustomerUserId)
            .HasMaxLength(450);

        modelBuilder.Entity<StudentProfile>()
            .HasIndex(profile => profile.PortalCustomerUserId)
            .IsUnique()
            .HasFilter("[PortalCustomerUserId] IS NOT NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<StudentProfile>()
            .HasIndex(profile => profile.InstitutionalEmail)
            .IsUnique()
            .HasFilter("[InstitutionalEmail] IS NOT NULL AND [InstitutionalEmail] <> '' AND [IsDeleted] = 0");

        modelBuilder.Entity<StudentGroup>()
            .Property(group => group.Code)
            .HasMaxLength(64);

        modelBuilder.Entity<StudentGroup>()
            .Property(group => group.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<StudentGroup>()
            .HasOne(group => group.Specialization)
            .WithMany(specialization => specialization.StudentGroups)
            .HasForeignKey(group => group.SpecializationId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudentGroup>()
            .HasOne(group => group.StudyPlan)
            .WithMany(plan => plan.StudentGroups)
            .HasForeignKey(group => group.StudyPlanId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudentGroup>()
            .HasIndex(group => new { group.StudyPlanId, group.FromSemesterNumber });

        modelBuilder.Entity<CourseGroup>()
            .Property(group => group.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<Room>()
            .Property(room => room.Name)
            .HasMaxLength(128);

        modelBuilder.Entity<ScheduleHoliday>()
            .Property(holiday => holiday.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.ScopeType)
            .HasMaxLength(64);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.Description)
            .HasMaxLength(1024);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.WeekType)
            .HasMaxLength(128);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.AllowedDays)
            .HasMaxLength(128);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.PreferredStartTime)
            .HasMaxLength(16);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.PreferredEndTime)
            .HasMaxLength(16);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.PreferredCourseDeliveryForms)
            .HasMaxLength(512);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.AllowedCourseDeliveryForms)
            .HasMaxLength(512);

        modelBuilder.Entity<TimeGrid>()
            .Property(grid => grid.AudienceGroup)
            .HasMaxLength(128);

        modelBuilder.Entity<TimeGrid>()
            .HasIndex(grid => new
            {
                grid.SemesterId,
                grid.Name
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<TimeGrid>()
            .HasIndex(grid => grid.SemesterId);

        modelBuilder.Entity<TimeGrid>()
            .HasIndex(grid => grid.ParentTimeGridId);

        modelBuilder.Entity<TimeGridSemesterRange>()
            .Property(range => range.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<TimeGridSemesterRange>()
            .Property(range => range.IncludedDates)
            .HasMaxLength(4000);

        modelBuilder.Entity<TimeGridSemesterRange>()
            .HasIndex(range => new
            {
                range.TimeGridId,
                range.SemesterId
            });

        modelBuilder.Entity<TimeGridSemesterRange>()
            .HasIndex(range => new
            {
                range.SemesterId,
                range.StartDate,
                range.EndDate
            });

        modelBuilder.Entity<Order>()
            .HasIndex(order => order.OrderNumber)
            .IsUnique();

        modelBuilder.Entity<Subject>()
            .HasIndex(subject => subject.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Category>()
            .Property(category => category.Icon)
            .HasMaxLength(64)
            .HasDefaultValue("bi-tag");

        modelBuilder.Entity<Category>()
            .Property(category => category.IsVisibleOnPortal)
            .HasDefaultValue(true);

        modelBuilder.Entity<Course>()
            .HasIndex(course => course.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Course>()
            .Property(course => course.ImageUrl)
            .HasMaxLength(500);

        modelBuilder.Entity<Course>()
            .HasOne(course => course.DefaultDeliveryMode)
            .WithMany(deliveryMode => deliveryMode.DefaultCourses)
            .HasForeignKey(course => course.DefaultDeliveryModeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDeliveryForm>()
            .HasIndex(courseDeliveryForm => courseDeliveryForm.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<DeliveryMode>()
            .HasIndex(deliveryMode => deliveryMode.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<University>()
            .Property(item => item.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<University>()
            .HasIndex(item => item.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<FieldOfStudy>()
            .Property(item => item.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<FieldOfStudy>()
            .HasIndex(item => item.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudyLanguage>()
            .Property(item => item.Name)
            .HasMaxLength(128);

        modelBuilder.Entity<StudyLanguage>()
            .HasIndex(item => item.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudyType>()
            .Property(item => item.Name)
            .HasMaxLength(128);

        modelBuilder.Entity<StudyType>()
            .HasIndex(item => item.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Faculty>()
            .Property(item => item.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<Faculty>()
            .HasIndex(item => item.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Specialization>()
            .Property(item => item.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<Specialization>()
            .HasIndex(item => item.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<ScheduleWeekType>()
            .Property(weekType => weekType.Name)
            .HasMaxLength(128);

        modelBuilder.Entity<ScheduleWeekType>()
            .HasIndex(weekType => weekType.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Room>()
            .HasIndex(room => room.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<ScheduleHoliday>()
            .HasIndex(holiday => holiday.Date)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<ScheduleStandardBlock>()
            .HasIndex(block => block.SortOrder)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0 AND [IsActive] = 1");

        modelBuilder.Entity<Semester>()
            .HasIndex(semester => semester.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<LecturerTitle>()
            .HasIndex(lecturerTitle => lecturerTitle.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Department>()
            .HasIndex(department => department.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<JobPosition>()
            .HasIndex(jobPosition => jobPosition.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<PortalFunction>()
            .HasIndex(portalFunction => portalFunction.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<WorkerPortalFunction>()
            .HasIndex(item => new
            {
                item.WorkerId,
                item.PortalFunctionId
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Worker>()
            .HasIndex(worker => worker.UserId)
            .IsUnique()
            .HasFilter("[UserId] IS NOT NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<Worker>()
            .HasIndex(worker => worker.InstitutionalEmail)
            .IsUnique()
            .HasFilter("[InstitutionalEmail] IS NOT NULL AND [InstitutionalEmail] <> '' AND [IsDeleted] = 0");

        modelBuilder.Entity<Worker>()
            .HasIndex(worker => worker.EmployeeNumber)
            .IsUnique()
            .HasFilter("[EmployeeNumber] IS NOT NULL AND [EmployeeNumber] <> '' AND [IsDeleted] = 0");

        modelBuilder.Entity<Lecturer>()
            .HasIndex(lecturer => lecturer.WorkerId)
            .IsUnique()
            .HasFilter("[WorkerId] IS NOT NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<SystemParameter>()
            .HasIndex(parameter => parameter.Key)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudentProfile>()
            .HasIndex(profile => profile.UserId)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudentProfile>()
            .HasIndex(profile => profile.StudentNumber)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudentProfile>()
            .HasIndex(profile => new
            {
                profile.LastName,
                profile.FirstName
            });

        modelBuilder.Entity<StudentGroup>()
            .HasIndex(group => group.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseGroup>()
            .HasIndex(group => new
            {
                group.CourseId,
                group.Name
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudentGroupMember>()
            .HasIndex(member => new
            {
                member.StudentGroupId,
                member.StudentProfileId
            })
            .IsUnique()
            .HasFilter("[StudentProfileId] IS NOT NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<StudentGroupMember>()
            .HasIndex(member => new
            {
                member.StudentGroupId,
                member.IsActive
            })
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseGroupStudentGroup>()
            .HasIndex(item => new
            {
                item.CourseGroupId,
                item.StudentGroupId
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseGroupMember>()
            .HasIndex(member => new
            {
                member.CourseGroupId,
                member.StudentProfileId
            })
            .IsUnique()
            .HasFilter("[StudentProfileId] IS NOT NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<CourseGroupMember>()
            .HasIndex(member => new
            {
                member.CourseGroupId,
                member.UserId
            })
            .IsUnique()
            .HasFilter("[UserId] IS NOT NULL AND [UserId] <> '' AND [StudentProfileId] IS NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<CourseGroupMember>()
            .HasIndex(member => new
            {
                member.CourseGroupId,
                member.IsActive
            })
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseGroupMember>()
            .HasIndex(member => member.EnrollmentId)
            .IsUnique()
            .HasFilter("[EnrollmentId] IS NOT NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<CourseDelivery>()
            .HasIndex(courseDelivery => new
            {
                courseDelivery.CourseId,
                courseDelivery.SortOrder
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<SubjectDelivery>()
            .HasIndex(subjectDelivery => new
            {
                subjectDelivery.SubjectId,
                subjectDelivery.SortOrder
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<User>()
            .HasIndex(user => user.NormalizedUserName)
            .HasDatabaseName("UserNameIndex")
            .IsUnique()
            .HasFilter("[NormalizedUserName] IS NOT NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<User>()
            .HasIndex(user => user.NormalizedEmail)
            .HasDatabaseName("EmailIndex")
            .HasFilter("[NormalizedEmail] IS NOT NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<Role>()
            .HasIndex(role => role.NormalizedName)
            .HasDatabaseName("RoleNameIndex")
            .IsUnique()
            .HasFilter("[NormalizedName] IS NOT NULL AND [IsDeleted] = 0");

        modelBuilder.Entity<User>()
            .HasOne(user => user.BuyerProfile)
            .WithOne(profile => profile.User)
            .HasForeignKey<BuyerProfile>(profile => profile.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<User>()
            .HasOne(user => user.StudentProfile)
            .WithOne(profile => profile.User)
            .HasForeignKey<StudentProfile>(profile => profile.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudentProfile>()
            .HasOne(profile => profile.PortalCustomerUser)
            .WithMany(user => user.PortalLinkedStudentProfiles)
            .HasForeignKey(profile => profile.PortalCustomerUserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Subject>()
            .HasOne(subject => subject.Category)
            .WithMany(category => category.Subjects)
            .HasForeignKey(subject => subject.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<SubjectDelivery>()
            .HasOne(subjectDelivery => subjectDelivery.Subject)
            .WithMany(subject => subject.Deliveries)
            .HasForeignKey(subjectDelivery => subjectDelivery.SubjectId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<SubjectDelivery>()
            .HasOne(subjectDelivery => subjectDelivery.CourseDeliveryForm)
            .WithMany()
            .HasForeignKey(subjectDelivery => subjectDelivery.CourseDeliveryFormId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Course>()
            .HasOne(course => course.Subject)
            .WithMany(subject => subject.Courses)
            .HasForeignKey(course => course.SubjectId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Course>()
            .HasOne(course => course.Semester)
            .WithMany(semester => semester.Courses)
            .HasForeignKey(course => course.SemesterId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Course>()
            .HasOne(course => course.MainLecturer)
            .WithMany()
            .HasForeignKey(course => course.MainLecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<SyllabusSectionDefinition>()
            .Property(item => item.Key)
            .HasMaxLength(64);

        modelBuilder.Entity<SyllabusSectionDefinition>()
            .Property(item => item.Title)
            .HasMaxLength(256);

        modelBuilder.Entity<SyllabusSectionDefinition>()
            .HasIndex(item => item.Key)
            .IsUnique();

        modelBuilder.Entity<GradingScaleBand>()
            .Property(item => item.PointsFrom)
            .HasPrecision(5, 2);

        modelBuilder.Entity<GradingScaleBand>()
            .Property(item => item.PointsTo)
            .HasPrecision(5, 2);

        modelBuilder.Entity<GradingScaleBand>()
            .Property(item => item.GradeValue)
            .HasPrecision(3, 1);

        modelBuilder.Entity<GradingScaleBand>()
            .Property(item => item.ShortLabel)
            .HasMaxLength(64);

        modelBuilder.Entity<GradingScaleBand>()
            .Property(item => item.EctsEquivalent)
            .HasMaxLength(64);

        modelBuilder.Entity<GradingScaleBand>()
            .Property(item => item.NluEquivalent)
            .HasMaxLength(64);

        modelBuilder.Entity<SyllabusDefaultRule>()
            .Property(item => item.Text)
            .HasMaxLength(2000);

        modelBuilder.Entity<CourseSyllabus>()
            .Property(item => item.CreditForm)
            .HasMaxLength(32);

        modelBuilder.Entity<CourseSyllabus>()
            .HasIndex(item => item.CourseId)
            .IsUnique();

        modelBuilder.Entity<Course>()
            .HasOne(course => course.Syllabus)
            .WithOne(syllabus => syllabus.Course)
            .HasForeignKey<CourseSyllabus>(syllabus => syllabus.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseSyllabus>()
            .HasOne(syllabus => syllabus.UpdatedByLecturer)
            .WithMany()
            .HasForeignKey(syllabus => syllabus.UpdatedByLecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseSyllabusSection>()
            .HasOne(section => section.CourseSyllabus)
            .WithMany(syllabus => syllabus.Sections)
            .HasForeignKey(section => section.CourseSyllabusId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseSyllabusSection>()
            .HasOne(section => section.SectionDefinition)
            .WithMany(definition => definition.CourseSections)
            .HasForeignKey(section => section.SectionDefinitionId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseSyllabusSection>()
            .HasIndex(section => new { section.CourseSyllabusId, section.SectionDefinitionId })
            .IsUnique();

        modelBuilder.Entity<Lecturer>()
            .HasOne(lecturer => lecturer.LecturerTitle)
            .WithMany(lecturerTitle => lecturerTitle.Lecturers)
            .HasForeignKey(lecturer => lecturer.LecturerTitleId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Lecturer>()
            .HasOne(lecturer => lecturer.Worker)
            .WithOne(worker => worker.LecturerProfile)
            .HasForeignKey<Lecturer>(lecturer => lecturer.WorkerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Worker>()
            .HasOne(worker => worker.User)
            .WithOne(user => user.WorkerProfile)
            .HasForeignKey<Worker>(worker => worker.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Worker>()
            .HasOne(worker => worker.Department)
            .WithMany(department => department.Workers)
            .HasForeignKey(worker => worker.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Worker>()
            .HasOne(worker => worker.JobPosition)
            .WithMany(jobPosition => jobPosition.Workers)
            .HasForeignKey(worker => worker.JobPositionId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<WorkerPortalFunction>()
            .HasOne(item => item.Worker)
            .WithMany(worker => worker.PortalFunctions)
            .HasForeignKey(item => item.WorkerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<WorkerPortalFunction>()
            .HasOne(item => item.PortalFunction)
            .WithMany(portalFunction => portalFunction.WorkerAssignments)
            .HasForeignKey(item => item.PortalFunctionId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<PortalAnnouncement>()
            .HasOne(item => item.AuthorWorker)
            .WithMany()
            .HasForeignKey(item => item.AuthorWorkerId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<PortalAnnouncementRead>()
            .Property(item => item.UserId)
            .HasMaxLength(450);

        modelBuilder.Entity<PortalAnnouncementRead>()
            .HasIndex(item => new { item.PortalAnnouncementId, item.UserId })
            .IsUnique();

        modelBuilder.Entity<PortalAnnouncementRead>()
            .HasOne(item => item.PortalAnnouncement)
            .WithMany()
            .HasForeignKey(item => item.PortalAnnouncementId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<PortalAnnouncementRead>()
            .HasOne(item => item.User)
            .WithMany()
            .HasForeignKey(item => item.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<PortalNewsArticle>()
            .HasOne(item => item.AuthorWorker)
            .WithMany()
            .HasForeignKey(item => item.AuthorWorkerId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<PortalNotification>()
            .Property(item => item.RecipientUserId)
            .HasMaxLength(450);

        modelBuilder.Entity<PortalNotification>()
            .Property(item => item.Type)
            .HasMaxLength(64);

        modelBuilder.Entity<PortalNotification>()
            .Property(item => item.SourceType)
            .HasMaxLength(64);

        modelBuilder.Entity<PortalNotification>()
            .Property(item => item.LinkUrl)
            .HasMaxLength(512);

        modelBuilder.Entity<PortalNotification>()
            .HasIndex(item => new { item.RecipientUserId, item.ReadAtUtc, item.CreatedAtUtc });

        modelBuilder.Entity<PortalNotification>()
            .HasIndex(item => new { item.SourceType, item.SourceId, item.RecipientUserId });

        modelBuilder.Entity<PortalNotification>()
            .HasOne(item => item.RecipientUser)
            .WithMany()
            .HasForeignKey(item => item.RecipientUserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<CourseDelivery>()
            .HasOne(courseDelivery => courseDelivery.Course)
            .WithMany(course => course.Deliveries)
            .HasForeignKey(courseDelivery => courseDelivery.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDelivery>()
            .HasOne(courseDelivery => courseDelivery.SubjectDelivery)
            .WithMany(subjectDelivery => subjectDelivery.CourseDeliveries)
            .HasForeignKey(courseDelivery => courseDelivery.SubjectDeliveryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDelivery>()
            .HasOne(courseDelivery => courseDelivery.CourseDeliveryForm)
            .WithMany(courseDeliveryForm => courseDeliveryForm.CourseDeliveries)
            .HasForeignKey(courseDelivery => courseDelivery.CourseDeliveryFormId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDeliveryLecturer>()
            .HasIndex(courseDeliveryLecturer => new
            {
                courseDeliveryLecturer.CourseDeliveryId,
                courseDeliveryLecturer.LecturerId
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseDeliveryLecturer>()
            .HasOne(courseDeliveryLecturer => courseDeliveryLecturer.CourseDelivery)
            .WithMany(courseDelivery => courseDelivery.Lecturers)
            .HasForeignKey(courseDeliveryLecturer => courseDeliveryLecturer.CourseDeliveryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDeliveryLecturer>()
            .HasOne(courseDeliveryLecturer => courseDeliveryLecturer.Lecturer)
            .WithMany(lecturer => lecturer.CourseDeliveryLecturers)
            .HasForeignKey(courseDeliveryLecturer => courseDeliveryLecturer.LecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.Course)
            .WithMany(course => course.Meetings)
            .HasForeignKey(meeting => meeting.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.CourseDelivery)
            .WithMany(delivery => delivery.Meetings)
            .HasForeignKey(meeting => meeting.CourseDeliveryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.Room)
            .WithMany(room => room.Meetings)
            .HasForeignKey(meeting => meeting.RoomId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.Lecturer)
            .WithMany(lecturer => lecturer.CourseMeetings)
            .HasForeignKey(meeting => meeting.LecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.RescheduledFromMeeting)
            .WithMany(meeting => meeting.RescheduledMeetings)
            .HasForeignKey(meeting => meeting.RescheduledFromMeetingId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeetingAttendance>()
            .HasOne(attendance => attendance.CourseMeeting)
            .WithMany(meeting => meeting.Attendances)
            .HasForeignKey(attendance => attendance.CourseMeetingId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeetingAttendance>()
            .HasOne(attendance => attendance.CourseGroupMember)
            .WithMany(member => member.MeetingAttendances)
            .HasForeignKey(attendance => attendance.CourseGroupMemberId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeetingAttendance>()
            .HasOne(attendance => attendance.RecordedByLecturer)
            .WithMany()
            .HasForeignKey(attendance => attendance.RecordedByLecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeetingAttendance>()
            .HasIndex(attendance => new
            {
                attendance.CourseMeetingId,
                attendance.CourseGroupMemberId
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseGradeComponent>()
            .HasOne(component => component.Course)
            .WithMany()
            .HasForeignKey(component => component.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGradeComponent>()
            .HasOne(component => component.CourseDelivery)
            .WithMany(delivery => delivery.GradeComponents)
            .HasForeignKey(component => component.CourseDeliveryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGradeComponent>()
            .Property(component => component.MaxPoints)
            .HasPrecision(8, 2);

        modelBuilder.Entity<CourseGradeComponent>()
            .HasOne(component => component.CourseTask)
            .WithMany()
            .HasForeignKey(component => component.CourseTaskId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGradeComponent>()
            .HasIndex(component => component.CourseTaskId)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0 AND [CourseTaskId] IS NOT NULL");

        modelBuilder.Entity<CourseGradeEntry>()
            .HasOne(entry => entry.CourseGradeComponent)
            .WithMany(component => component.Entries)
            .HasForeignKey(entry => entry.CourseGradeComponentId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGradeEntry>()
            .HasOne(entry => entry.CourseGroupMember)
            .WithMany(member => member.GradeEntries)
            .HasForeignKey(entry => entry.CourseGroupMemberId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGradeEntry>()
            .HasOne(entry => entry.RecordedByLecturer)
            .WithMany()
            .HasForeignKey(entry => entry.RecordedByLecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGradeEntry>()
            .Property(entry => entry.EarnedPoints)
            .HasPrecision(8, 2);

        modelBuilder.Entity<CourseGradeEntry>()
            .HasIndex(entry => new
            {
                entry.CourseGradeComponentId,
                entry.CourseGroupMemberId
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseFinalGrade>()
            .HasOne(grade => grade.Course)
            .WithMany(course => course.FinalGrades)
            .HasForeignKey(grade => grade.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseFinalGrade>()
            .HasOne(grade => grade.CourseGroupMember)
            .WithMany(member => member.FinalGrades)
            .HasForeignKey(grade => grade.CourseGroupMemberId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseFinalGrade>()
            .HasOne(grade => grade.IssuedByLecturer)
            .WithMany()
            .HasForeignKey(grade => grade.IssuedByLecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseFinalGrade>()
            .Property(grade => grade.FinalGradeValue)
            .HasPrecision(3, 1);

        modelBuilder.Entity<CourseFinalGrade>()
            .HasIndex(grade => new
            {
                grade.CourseId,
                grade.CourseGroupMemberId
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseTask>()
            .HasOne(task => task.Course)
            .WithMany()
            .HasForeignKey(task => task.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseTask>()
            .HasOne(task => task.CourseDelivery)
            .WithMany(delivery => delivery.Tasks)
            .HasForeignKey(task => task.CourseDeliveryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseTaskSubmission>()
            .HasOne(submission => submission.CourseTask)
            .WithMany(task => task.Submissions)
            .HasForeignKey(submission => submission.CourseTaskId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseTaskSubmission>()
            .HasOne(submission => submission.CourseGroupMember)
            .WithMany(member => member.TaskSubmissions)
            .HasForeignKey(submission => submission.CourseGroupMemberId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseTaskSubmission>()
            .HasOne(submission => submission.GradedByLecturer)
            .WithMany()
            .HasForeignKey(submission => submission.GradedByLecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseTaskSubmission>()
            .HasIndex(submission => new { submission.CourseTaskId, submission.CourseGroupMemberId })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseTaskSubmissionAttachment>()
            .HasOne(attachment => attachment.CourseTaskSubmission)
            .WithMany(submission => submission.Attachments)
            .HasForeignKey(attachment => attachment.CourseTaskSubmissionId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseTest>()
            .HasOne(test => test.Course)
            .WithMany()
            .HasForeignKey(test => test.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseTest>()
            .HasOne(test => test.CourseDelivery)
            .WithMany(delivery => delivery.Tests)
            .HasForeignKey(test => test.CourseDeliveryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDeliveryMaterialFolder>()
            .HasOne(folder => folder.Course)
            .WithMany()
            .HasForeignKey(folder => folder.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDeliveryMaterialFolder>()
            .HasOne(folder => folder.CourseDelivery)
            .WithMany(delivery => delivery.MaterialFolders)
            .HasForeignKey(folder => folder.CourseDeliveryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDeliveryMaterialFolder>()
            .HasOne(folder => folder.ParentFolder)
            .WithMany(folder => folder.ChildFolders)
            .HasForeignKey(folder => folder.ParentFolderId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDeliveryMaterialFolder>()
            .Property(folder => folder.Name)
            .HasMaxLength(120);

        modelBuilder.Entity<CourseDeliveryMaterialFolder>()
            .HasIndex(folder => new { folder.CourseDeliveryId, folder.ParentFolderId, folder.Name })
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseDeliveryMaterial>()
            .HasOne(material => material.Course)
            .WithMany()
            .HasForeignKey(material => material.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDeliveryMaterial>()
            .HasOne(material => material.CourseDelivery)
            .WithMany(delivery => delivery.Materials)
            .HasForeignKey(material => material.CourseDeliveryId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDeliveryMaterial>()
            .HasOne(material => material.Folder)
            .WithMany(folder => folder.Materials)
            .HasForeignKey(material => material.FolderId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Address>()
            .HasOne(address => address.User)
            .WithMany(user => user.Addresses)
            .HasForeignKey(address => address.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Address>()
            .HasOne(address => address.BuyerProfile)
            .WithMany(profile => profile.Addresses)
            .HasForeignKey(address => address.BuyerProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Order>()
            .HasOne(order => order.User)
            .WithMany(user => user.Orders)
            .HasForeignKey(order => order.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Order>()
            .HasOne(order => order.BuyerProfile)
            .WithMany(profile => profile.Orders)
            .HasForeignKey(order => order.BuyerProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<OrderItem>()
            .HasOne(orderItem => orderItem.Order)
            .WithMany(order => order.OrderItems)
            .HasForeignKey(orderItem => orderItem.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<OrderItem>()
            .HasOne(orderItem => orderItem.Course)
            .WithMany(course => course.OrderItems)
            .HasForeignKey(orderItem => orderItem.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Payment>()
            .HasOne(payment => payment.Order)
            .WithMany(order => order.Payments)
            .HasForeignKey(payment => payment.OrderId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Payment>()
            .HasOne(payment => payment.StudentCharge)
            .WithMany(charge => charge.Payments)
            .HasForeignKey(payment => payment.StudentChargeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Payment>()
            .ToTable(table => table.HasCheckConstraint(
                "CK_Payments_ExactlyOneSource",
                "([OrderId] IS NOT NULL AND [StudentChargeId] IS NULL) OR ([OrderId] IS NULL AND [StudentChargeId] IS NOT NULL)"));

        modelBuilder.Entity<Payment>()
            .HasIndex(payment => new { payment.StudentChargeId, payment.TransactionReference })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0 AND [StudentChargeId] IS NOT NULL");

        modelBuilder.Entity<StudyPlanTuitionRate>()
            .HasIndex(rate => new { rate.StudyPlanId, rate.ValidFrom })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudentBillingAgreement>()
            .HasIndex(agreement => new { agreement.StudentProfileId, agreement.Status })
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudentCharge>()
            .HasIndex(charge => new
            {
                charge.StudentBillingAgreementId,
                charge.BillingYear,
                charge.BillingMonth
            })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudentCharge>()
            .HasOne(charge => charge.StudentProfile)
            .WithMany(student => student.Charges)
            .HasForeignKey(charge => charge.StudentProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<TuitionDiscountRequest>()
            .HasIndex(request => new { request.StudentBillingAgreementId, request.Status })
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<TuitionDiscountRequest>()
            .HasOne(request => request.StudentProfile)
            .WithMany(student => student.TuitionDiscountRequests)
            .HasForeignKey(request => request.StudentProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.InvoiceNumber)
            .HasMaxLength(32);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.SellerName)
            .HasMaxLength(256);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.SellerNip)
            .HasMaxLength(20);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.SellerAddress)
            .HasMaxLength(500);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.SellerBankAccount)
            .HasMaxLength(64);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.BuyerName)
            .HasMaxLength(256);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.BuyerNip)
            .HasMaxLength(20);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.BuyerAddress)
            .HasMaxLength(500);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.BuyerEmail)
            .HasMaxLength(200);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.Currency)
            .HasMaxLength(8);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.KsefNumber)
            .HasMaxLength(64);

        modelBuilder.Entity<Invoice>()
            .Property(invoice => invoice.KsefReference)
            .HasMaxLength(128);

        modelBuilder.Entity<Invoice>()
            .HasIndex(invoice => invoice.OrderId)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0 AND [OrderId] IS NOT NULL");

        modelBuilder.Entity<Invoice>()
            .HasIndex(invoice => invoice.StudentChargeId)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0 AND [StudentChargeId] IS NOT NULL");

        modelBuilder.Entity<Invoice>()
            .HasIndex(invoice => invoice.InvoiceNumber)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Invoice>()
            .HasIndex(invoice => new { invoice.IssueYear, invoice.SequenceNumber })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Invoice>()
            .HasOne(invoice => invoice.Order)
            .WithOne(order => order.Invoice)
            .HasForeignKey<Invoice>(invoice => invoice.OrderId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Invoice>()
            .HasOne(invoice => invoice.StudentCharge)
            .WithOne(charge => charge.Invoice)
            .HasForeignKey<Invoice>(invoice => invoice.StudentChargeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Invoice>()
            .ToTable(table => table.HasCheckConstraint(
                "CK_Invoices_ExactlyOneSource",
                "([OrderId] IS NOT NULL AND [StudentChargeId] IS NULL) OR ([OrderId] IS NULL AND [StudentChargeId] IS NOT NULL)"));

        modelBuilder.Entity<Invoice>()
            .HasOne(invoice => invoice.Payment)
            .WithMany(payment => payment.Invoices)
            .HasForeignKey(invoice => invoice.PaymentId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<InvoiceLine>()
            .Property(line => line.Name)
            .HasMaxLength(512);

        modelBuilder.Entity<InvoiceLine>()
            .HasOne(line => line.Invoice)
            .WithMany(invoice => invoice.Lines)
            .HasForeignKey(line => line.InvoiceId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<InvoiceLine>()
            .HasOne(line => line.OrderItem)
            .WithMany()
            .HasForeignKey(line => line.OrderItemId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<BuyerProfile>()
            .Property(profile => profile.CompanyName)
            .HasMaxLength(256);

        modelBuilder.Entity<BuyerProfile>()
            .Property(profile => profile.Nip)
            .HasMaxLength(20);

        modelBuilder.Entity<Enrollment>()
            .HasOne(enrollment => enrollment.User)
            .WithMany(user => user.Enrollments)
            .HasForeignKey(enrollment => enrollment.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Enrollment>()
            .HasOne(enrollment => enrollment.Course)
            .WithMany(course => course.Enrollments)
            .HasForeignKey(enrollment => enrollment.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Enrollment>()
            .HasOne(enrollment => enrollment.OrderItem)
            .WithMany(orderItem => orderItem.Enrollments)
            .HasForeignKey(enrollment => enrollment.OrderItemId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Enrollment>()
            .HasOne(enrollment => enrollment.StudentStudyPlan)
            .WithMany(plan => plan.Enrollments)
            .HasForeignKey(enrollment => enrollment.StudentStudyPlanId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudyPlan>()
            .Property(plan => plan.Name)
            .HasMaxLength(256);

        modelBuilder.Entity<StudyPlan>()
            .Property(plan => plan.Code)
            .HasMaxLength(128);

        modelBuilder.Entity<StudyPlan>()
            .Property(plan => plan.BadgeLabel)
            .HasMaxLength(128);

        modelBuilder.Entity<StudyPlan>()
            .HasOne(plan => plan.University)
            .WithMany(university => university.StudyPlans)
            .HasForeignKey(plan => plan.UniversityId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudyPlan>()
            .HasOne(plan => plan.FieldOfStudy)
            .WithMany(field => field.StudyPlans)
            .HasForeignKey(plan => plan.FieldOfStudyId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudyPlan>()
            .HasOne(plan => plan.DeliveryMode)
            .WithMany(mode => mode.StudyPlans)
            .HasForeignKey(plan => plan.DeliveryModeId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudyPlan>()
            .HasOne(plan => plan.StudyType)
            .WithMany(studyType => studyType.StudyPlans)
            .HasForeignKey(plan => plan.StudyTypeId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudyPlan>()
            .HasOne(plan => plan.StudyLanguage)
            .WithMany(language => language.StudyPlans)
            .HasForeignKey(plan => plan.StudyLanguageId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudyPlan>()
            .HasOne(plan => plan.Faculty)
            .WithMany(faculty => faculty.StudyPlans)
            .HasForeignKey(plan => plan.FacultyId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudyPlan>()
            .HasOne(plan => plan.AdvisorWorker)
            .WithMany()
            .HasForeignKey(plan => plan.AdvisorWorkerId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudyPlanSemester>()
            .HasOne(semester => semester.StudyPlan)
            .WithMany(plan => plan.Semesters)
            .HasForeignKey(semester => semester.StudyPlanId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudyPlanSemester>()
            .HasIndex(semester => new { semester.StudyPlanId, semester.SemesterNumber })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudyPlanItem>()
            .HasOne(item => item.StudyPlanSemester)
            .WithMany(semester => semester.Items)
            .HasForeignKey(item => item.StudyPlanSemesterId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudyPlanItem>()
            .HasOne(item => item.Subject)
            .WithMany()
            .HasForeignKey(item => item.SubjectId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudyPlanItem>()
            .HasOne(item => item.Course)
            .WithMany()
            .HasForeignKey(item => item.CourseId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudyPlanItem>()
            .Property(item => item.AssessmentType)
            .HasMaxLength(8);

        modelBuilder.Entity<StudyPlanItem>()
            .Property(item => item.Language)
            .HasMaxLength(64);

        modelBuilder.Entity<StudyPlanItemHour>()
            .HasOne(hour => hour.StudyPlanItem)
            .WithMany(item => item.Hours)
            .HasForeignKey(hour => hour.StudyPlanItemId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudyPlanItemHour>()
            .HasOne(hour => hour.CourseDeliveryForm)
            .WithMany()
            .HasForeignKey(hour => hour.CourseDeliveryFormId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudyPlanUnlockRule>()
            .HasOne(rule => rule.StudyPlan)
            .WithMany(plan => plan.UnlockRules)
            .HasForeignKey(rule => rule.StudyPlanId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudyPlanUnlockRule>()
            .HasOne(rule => rule.Course)
            .WithMany()
            .HasForeignKey(rule => rule.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudyPlanUnlockRule>()
            .HasIndex(rule => new { rule.StudyPlanId, rule.CourseId })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<StudyPlanSpecialization>()
            .HasKey(item => new { item.StudyPlanId, item.SpecializationId });

        modelBuilder.Entity<StudyPlanSpecialization>()
            .HasOne(item => item.StudyPlan)
            .WithMany(plan => plan.StudyPlanSpecializations)
            .HasForeignKey(item => item.StudyPlanId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<StudyPlanSpecialization>()
            .HasOne(item => item.Specialization)
            .WithMany(specialization => specialization.StudyPlanSpecializations)
            .HasForeignKey(item => item.SpecializationId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudentStudyPlan>()
            .HasOne(assignment => assignment.StudentProfile)
            .WithMany(profile => profile.StudentStudyPlans)
            .HasForeignKey(assignment => assignment.StudentProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudentStudyPlan>()
            .HasOne(assignment => assignment.StudyPlan)
            .WithMany(plan => plan.StudentStudyPlans)
            .HasForeignKey(assignment => assignment.StudyPlanId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudentStudyPlan>()
            .HasOne(assignment => assignment.StudentGroup)
            .WithMany()
            .HasForeignKey(assignment => assignment.StudentGroupId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<StudentStudyPlan>()
            .HasIndex(assignment => new { assignment.StudentProfileId, assignment.StudyPlanId })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.DeliveryMode)
            .WithMany(deliveryMode => deliveryMode.Meetings)
            .HasForeignKey(meeting => meeting.DeliveryModeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.TimeGrid)
            .WithMany()
            .HasForeignKey(meeting => meeting.TimeGridId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<CourseMeeting>()
            .HasIndex(meeting => new { meeting.StartAt, meeting.EndAt })
            .HasDatabaseName("IX_CourseMeetings_StartAt_EndAt")
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<TimeGrid>()
            .HasOne(grid => grid.ParentTimeGrid)
            .WithMany(grid => grid.ChildTimeGrids)
            .HasForeignKey(grid => grid.ParentTimeGridId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<TimeGrid>()
            .HasOne(grid => grid.Semester)
            .WithMany()
            .HasForeignKey(grid => grid.SemesterId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<TimeGridSemesterRange>()
            .HasOne(range => range.TimeGrid)
            .WithMany(grid => grid.SemesterRanges)
            .HasForeignKey(range => range.TimeGridId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<TimeGridSemesterRange>()
            .HasOne(range => range.Semester)
            .WithMany(semester => semester.TimeGridSemesterRanges)
            .HasForeignKey(range => range.SemesterId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudentGroupMember>()
            .HasOne(member => member.StudentGroup)
            .WithMany(group => group.Members)
            .HasForeignKey(member => member.StudentGroupId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudentGroupMember>()
            .HasOne(member => member.StudentProfile)
            .WithMany(profile => profile.StudentGroupMembers)
            .HasForeignKey(member => member.StudentProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StudentGroupMember>()
            .HasOne(member => member.User)
            .WithMany(user => user.StudentGroupMembers)
            .HasForeignKey(member => member.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGroup>()
            .HasOne(group => group.Course)
            .WithMany(course => course.CourseGroups)
            .HasForeignKey(group => group.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGroupStudentGroup>()
            .HasOne(item => item.CourseGroup)
            .WithMany(group => group.StudentGroups)
            .HasForeignKey(item => item.CourseGroupId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGroupStudentGroup>()
            .HasOne(item => item.StudentGroup)
            .WithMany(group => group.CourseGroups)
            .HasForeignKey(item => item.StudentGroupId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGroupMember>()
            .HasOne(member => member.CourseGroup)
            .WithMany(group => group.Members)
            .HasForeignKey(member => member.CourseGroupId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGroupMember>()
            .HasOne(member => member.StudentProfile)
            .WithMany(profile => profile.CourseGroupMembers)
            .HasForeignKey(member => member.StudentProfileId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGroupMember>()
            .HasOne(member => member.User)
            .WithMany(user => user.CourseGroupMembers)
            .HasForeignKey(member => member.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseGroupMember>()
            .HasOne(member => member.Enrollment)
            .WithOne(enrollment => enrollment.CourseGroupMember)
            .HasForeignKey<CourseGroupMember>(member => member.EnrollmentId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<AuditLog>()
            .Property(log => log.ActionType)
            .HasMaxLength(64);

        modelBuilder.Entity<AuditLog>()
            .Property(log => log.ActorUserId)
            .HasMaxLength(450);

        modelBuilder.Entity<AuditLog>()
            .Property(log => log.ActorEmail)
            .HasMaxLength(256);

        modelBuilder.Entity<AuditLog>()
            .Property(log => log.EntityName)
            .HasMaxLength(256);

        modelBuilder.Entity<AuditLog>()
            .Property(log => log.EntityId)
            .HasMaxLength(512);

        modelBuilder.Entity<AuditLog>()
            .HasIndex(log => log.OccurredAtUtc);

        modelBuilder.Entity<AuditLog>()
            .HasIndex(log => log.ActorUserId);

        modelBuilder.Entity<AuditLog>()
            .HasIndex(log => new { log.EntityName, log.EntityId });

        modelBuilder.Entity<SecurityLog>()
            .Property(log => log.EventType)
            .HasMaxLength(64);

        modelBuilder.Entity<SecurityLog>()
            .Property(log => log.UserId)
            .HasMaxLength(450);

        modelBuilder.Entity<SecurityLog>()
            .Property(log => log.UserNameOrEmail)
            .HasMaxLength(256);

        modelBuilder.Entity<SecurityLog>()
            .Property(log => log.FailureReason)
            .HasMaxLength(128);

        modelBuilder.Entity<SecurityLog>()
            .Property(log => log.IpAddress)
            .HasMaxLength(64);

        modelBuilder.Entity<SecurityLog>()
            .Property(log => log.UserAgent)
            .HasMaxLength(512);

        modelBuilder.Entity<SecurityLog>()
            .HasIndex(log => log.OccurredAtUtc);

        modelBuilder.Entity<SecurityLog>()
            .HasIndex(log => log.EventType);

        modelBuilder.Entity<SecurityLog>()
            .HasIndex(log => log.UserId);

        modelBuilder.Entity<SecurityLog>()
            .HasIndex(log => log.UserNameOrEmail);

        ApplySoftDeleteQueryFilter<User>(modelBuilder);
        ApplySoftDeleteQueryFilter<Role>(modelBuilder);
        ApplySoftDeleteQueryFilter<Address>(modelBuilder);
        ApplySoftDeleteQueryFilter<BuyerProfile>(modelBuilder);
        ApplySoftDeleteQueryFilter<Category>(modelBuilder);
        ApplySoftDeleteQueryFilter<Department>(modelBuilder);
        ApplySoftDeleteQueryFilter<JobPosition>(modelBuilder);
        ApplySoftDeleteQueryFilter<PortalFunction>(modelBuilder);
        ApplySoftDeleteQueryFilter<WorkerPortalFunction>(modelBuilder);
        ApplySoftDeleteQueryFilter<PortalAnnouncement>(modelBuilder);
        ApplySoftDeleteQueryFilter<PortalNewsArticle>(modelBuilder);
        ApplySoftDeleteQueryFilter<PortalNotification>(modelBuilder);
        ApplySoftDeleteQueryFilter<Worker>(modelBuilder);
        ApplySoftDeleteQueryFilter<Course>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseDelivery>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseDeliveryForm>(modelBuilder);
        ApplySoftDeleteQueryFilter<DeliveryMode>(modelBuilder);
        ApplySoftDeleteQueryFilter<University>(modelBuilder);
        ApplySoftDeleteQueryFilter<FieldOfStudy>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudyLanguage>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudyType>(modelBuilder);
        ApplySoftDeleteQueryFilter<Faculty>(modelBuilder);
        ApplySoftDeleteQueryFilter<Specialization>(modelBuilder);
        ApplySoftDeleteQueryFilter<Room>(modelBuilder);
        ApplySoftDeleteQueryFilter<ScheduleHoliday>(modelBuilder);
        ApplySoftDeleteQueryFilter<ScheduleStandardBlock>(modelBuilder);
        ApplySoftDeleteQueryFilter<TimeGrid>(modelBuilder);
        ApplySoftDeleteQueryFilter<TimeGridSemesterRange>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseDeliveryLecturer>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseMeeting>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseMeetingAttendance>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseGradeComponent>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseGradeEntry>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseFinalGrade>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseTask>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseTaskSubmission>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseTaskSubmissionAttachment>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseTest>(modelBuilder);
        ApplySoftDeleteQueryFilter<Enrollment>(modelBuilder);
        ApplySoftDeleteQueryFilter<Lecturer>(modelBuilder);
        ApplySoftDeleteQueryFilter<LecturerTitle>(modelBuilder);
        ApplySoftDeleteQueryFilter<Order>(modelBuilder);
        ApplySoftDeleteQueryFilter<OrderItem>(modelBuilder);
        ApplySoftDeleteQueryFilter<Payment>(modelBuilder);
        ApplySoftDeleteQueryFilter<Invoice>(modelBuilder);
        ApplySoftDeleteQueryFilter<InvoiceLine>(modelBuilder);
        ApplySoftDeleteQueryFilter<Semester>(modelBuilder);
        ApplySoftDeleteQueryFilter<SystemParameter>(modelBuilder);
        ApplySoftDeleteQueryFilter<SyllabusSectionDefinition>(modelBuilder);
        ApplySoftDeleteQueryFilter<GradingScaleBand>(modelBuilder);
        ApplySoftDeleteQueryFilter<SyllabusDefaultRule>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseSyllabus>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseSyllabusSection>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudentProfile>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudentGroup>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudentGroupMember>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseGroup>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseGroupStudentGroup>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseGroupMember>(modelBuilder);
        ApplySoftDeleteQueryFilter<Subject>(modelBuilder);
        ApplySoftDeleteQueryFilter<SubjectDelivery>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudyPlan>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudyPlanTuitionRate>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudentBillingAgreement>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudentCharge>(modelBuilder);
        ApplySoftDeleteQueryFilter<TuitionDiscountRequest>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudyPlanSemester>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudyPlanItem>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudyPlanItemHour>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudyPlanUnlockRule>(modelBuilder);
        ApplySoftDeleteQueryFilter<StudentStudyPlan>(modelBuilder);
    }

    private static void ApplySoftDeleteQueryFilter<TEntity>(ModelBuilder modelBuilder)
        where TEntity : class, IAuditableEntity
    {
        modelBuilder.Entity<TEntity>().HasQueryFilter(entity => !entity.IsDeleted);
    }

    private List<AuditEntry> PrepareAuditEntries(DateTime utcNow, string? actorUserId)
    {
        var auditEntries = new List<AuditEntry>();

        foreach (var entry in ChangeTracker.Entries())
        {
            if (entry.Entity is AuditLog or SecurityLog || entry.State is EntityState.Detached or EntityState.Unchanged)
            {
                continue;
            }

            if (entry.Entity is IAuditableEntity auditableEntity)
            {
                HandleAuditMetadata(entry, auditableEntity, utcNow, actorUserId);
            }

            if (!AuditPolicy.IsTracked(entry.Entity.GetType()))
            {
                continue;
            }

            var auditEntry = BuildAuditEntry(entry);
            if (auditEntry is null)
            {
                continue;
            }

            auditEntries.Add(auditEntry);
        }

        return auditEntries;
    }

    private static void HandleAuditMetadata(EntityEntry entry, IAuditableEntity auditableEntity, DateTime utcNow, string? actorUserId)
    {
        switch (entry.State)
        {
            case EntityState.Added:
                auditableEntity.CreateDatetimeAt = utcNow;
                auditableEntity.CreatedByUserId = actorUserId;
                auditableEntity.IsDeleted = false;
                break;

            case EntityState.Modified:
                var isDeletedProperty = entry.Property(nameof(IAuditableEntity.IsDeleted));
                var isSoftDelete = isDeletedProperty.IsModified &&
                                   isDeletedProperty.CurrentValue is true &&
                                   isDeletedProperty.OriginalValue is false;
                var isRestore = isDeletedProperty.IsModified &&
                                isDeletedProperty.CurrentValue is false &&
                                isDeletedProperty.OriginalValue is true;

                if (isSoftDelete)
                {
                    auditableEntity.DeleteDatetimeAt = utcNow;
                    auditableEntity.DeletedByUserId = actorUserId;
                }

                if (isRestore)
                {
                    auditableEntity.DeleteDatetimeAt = null;
                    auditableEntity.DeletedByUserId = null;
                }

                auditableEntity.EditDatetimeAt = utcNow;
                auditableEntity.EditedByUserId = actorUserId;
                break;

            case EntityState.Deleted:
                entry.State = EntityState.Modified;
                auditableEntity.IsDeleted = true;
                auditableEntity.DeleteDatetimeAt = utcNow;
                auditableEntity.DeletedByUserId = actorUserId;
                auditableEntity.EditDatetimeAt = utcNow;
                auditableEntity.EditedByUserId = actorUserId;
                break;
        }
    }

    private static AuditEntry? BuildAuditEntry(EntityEntry entry)
    {
        var actionType = ResolveActionType(entry);
        if (!AuditPolicy.ShouldPersistAction(AuditPolicy.GetMode(entry.Entity.GetType()), actionType))
        {
            return null;
        }

        var auditEntry = new AuditEntry(entry)
        {
            EntityName = entry.Metadata.ClrType.Name,
            ActionType = actionType
        };

        foreach (var property in entry.Properties)
        {
            if (property.Metadata.IsShadowProperty() || SensitiveAuditProperties.Contains(property.Metadata.Name))
            {
                continue;
            }

            if (property.IsTemporary)
            {
                auditEntry.TemporaryProperties.Add(property);
                continue;
            }

            if (property.Metadata.IsPrimaryKey())
            {
                auditEntry.KeyValues[property.Metadata.Name] = property.CurrentValue;
                continue;
            }

            switch (entry.State)
            {
                case EntityState.Added:
                    auditEntry.NewValues[property.Metadata.Name] = property.CurrentValue;
                    break;

                case EntityState.Modified:
                    if (!property.IsModified)
                    {
                        continue;
                    }

                    if (Equals(property.OriginalValue, property.CurrentValue))
                    {
                        continue;
                    }

                    auditEntry.OldValues[property.Metadata.Name] = property.OriginalValue;
                    auditEntry.NewValues[property.Metadata.Name] = property.CurrentValue;
                    break;

                case EntityState.Deleted:
                    auditEntry.OldValues[property.Metadata.Name] = property.OriginalValue;
                    break;
            }
        }

        if (auditEntry.ActionType == AuditActionType.Update.ToString() && auditEntry.NewValues.Count == 0)
        {
            return null;
        }

        return auditEntry;
    }

    private static string ResolveActionType(EntityEntry entry)
    {
        if (entry.State == EntityState.Added)
        {
            return AuditActionType.Create.ToString();
        }

        if (entry.State == EntityState.Deleted)
        {
            return AuditActionType.Delete.ToString();
        }

        if (entry.Entity is not IAuditableEntity)
        {
            return AuditActionType.Update.ToString();
        }

        var isDeletedProperty = entry.Properties.FirstOrDefault(property => property.Metadata.Name == nameof(IAuditableEntity.IsDeleted));
        if (isDeletedProperty?.IsModified == true)
        {
            if (isDeletedProperty.CurrentValue is true && isDeletedProperty.OriginalValue is false)
            {
                return AuditActionType.SoftDelete.ToString();
            }

            if (isDeletedProperty.CurrentValue is false && isDeletedProperty.OriginalValue is true)
            {
                return AuditActionType.Restore.ToString();
            }
        }

        return AuditActionType.Update.ToString();
    }

    private async Task PersistAuditEntriesAsync(IEnumerable<AuditEntry> auditEntries, DateTime utcNow, string? actorUserId, string? actorEmail, CancellationToken cancellationToken)
    {
        var pendingEntries = auditEntries.ToList();
        if (pendingEntries.Count == 0)
        {
            return;
        }

        foreach (var auditEntry in pendingEntries.Where(entry => entry.HasTemporaryProperties))
        {
            foreach (var property in auditEntry.TemporaryProperties)
            {
                if (property.Metadata.IsPrimaryKey())
                {
                    auditEntry.KeyValues[property.Metadata.Name] = property.CurrentValue;
                }
                else
                {
                    auditEntry.NewValues[property.Metadata.Name] = property.CurrentValue;
                }
            }
        }

        var auditLogs = pendingEntries
            .Select(entry => entry.ToAuditLog(utcNow, actorUserId, actorEmail))
            .ToList();

        AuditLogs.AddRange(auditLogs);
        await base.SaveChangesAsync(true, cancellationToken);
    }
}
