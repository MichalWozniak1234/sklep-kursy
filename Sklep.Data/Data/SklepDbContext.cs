using System.Linq.Expressions;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Audit;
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
        nameof(IdentityUserToken<string>.Value)
    ];

    private readonly ICurrentUserContext? _currentUserContext;

    public SklepDbContext(DbContextOptions<SklepDbContext> options, ICurrentUserContext? currentUserContext = null)
        : base(options)
    {
        _currentUserContext = currentUserContext;
    }

    public DbSet<Subject> Subjects => Set<Subject>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<CourseDeliveryForm> CourseDeliveryForms => Set<CourseDeliveryForm>();
    public DbSet<CourseDelivery> CourseDeliveries => Set<CourseDelivery>();
    public DbSet<CourseMeeting> CourseMeetings => Set<CourseMeeting>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Lecturer> Lecturers => Set<Lecturer>();
    public DbSet<Semester> Semesters => Set<Semester>();
    public DbSet<BuyerProfile> BuyerProfiles => Set<BuyerProfile>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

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

        var auditEntries = PrepareAuditEntries(utcNow, actorUserId);
        var result = await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
        await PersistAuditEntriesAsync(auditEntries, utcNow, actorUserId, actorEmail, cancellationToken);

        return result;
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Course>()
            .Property(course => course.Price)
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

        modelBuilder.Entity<Enrollment>()
            .Property(enrollment => enrollment.ProgressPercentage)
            .HasPrecision(5, 2);

        modelBuilder.Entity<Order>()
            .HasIndex(order => order.OrderNumber)
            .IsUnique();

        modelBuilder.Entity<Subject>()
            .HasIndex(subject => subject.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Course>()
            .HasIndex(course => course.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseDeliveryForm>()
            .HasIndex(courseDeliveryForm => courseDeliveryForm.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Semester>()
            .HasIndex(semester => semester.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseDelivery>()
            .HasIndex(courseDelivery => new
            {
                courseDelivery.CourseId,
                courseDelivery.CourseDeliveryFormId,
                courseDelivery.SortOrder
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

        modelBuilder.Entity<Subject>()
            .HasOne(subject => subject.Category)
            .WithMany(category => category.Subjects)
            .HasForeignKey(subject => subject.CategoryId)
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

        modelBuilder.Entity<CourseDelivery>()
            .HasOne(courseDelivery => courseDelivery.Course)
            .WithMany(course => course.Deliveries)
            .HasForeignKey(courseDelivery => courseDelivery.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDelivery>()
            .HasOne(courseDelivery => courseDelivery.CourseDeliveryForm)
            .WithMany(courseDeliveryForm => courseDeliveryForm.CourseDeliveries)
            .HasForeignKey(courseDelivery => courseDelivery.CourseDeliveryFormId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseDelivery>()
            .HasOne(courseDelivery => courseDelivery.Lecturer)
            .WithMany(lecturer => lecturer.CourseDeliveries)
            .HasForeignKey(courseDelivery => courseDelivery.LecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.Course)
            .WithMany(course => course.Meetings)
            .HasForeignKey(meeting => meeting.CourseId)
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
            .OnDelete(DeleteBehavior.Cascade);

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
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<AuditLog>()
            .Property(log => log.ActionType)
            .HasMaxLength(64);

        modelBuilder.Entity<AuditLog>()
            .Property(log => log.EntityName)
            .HasMaxLength(256);

        modelBuilder.Entity<AuditLog>()
            .Property(log => log.EntityId)
            .HasMaxLength(512);

        ApplySoftDeleteQueryFilter<User>(modelBuilder);
        ApplySoftDeleteQueryFilter<Role>(modelBuilder);
        ApplySoftDeleteQueryFilter<UserRole>(modelBuilder);
        ApplySoftDeleteQueryFilter<Address>(modelBuilder);
        ApplySoftDeleteQueryFilter<BuyerProfile>(modelBuilder);
        ApplySoftDeleteQueryFilter<Category>(modelBuilder);
        ApplySoftDeleteQueryFilter<Course>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseDelivery>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseDeliveryForm>(modelBuilder);
        ApplySoftDeleteQueryFilter<CourseMeeting>(modelBuilder);
        ApplySoftDeleteQueryFilter<Enrollment>(modelBuilder);
        ApplySoftDeleteQueryFilter<Lecturer>(modelBuilder);
        ApplySoftDeleteQueryFilter<Order>(modelBuilder);
        ApplySoftDeleteQueryFilter<OrderItem>(modelBuilder);
        ApplySoftDeleteQueryFilter<Payment>(modelBuilder);
        ApplySoftDeleteQueryFilter<Semester>(modelBuilder);
        ApplySoftDeleteQueryFilter<Subject>(modelBuilder);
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
            if (entry.Entity is AuditLog || entry.State is EntityState.Detached or EntityState.Unchanged)
            {
                continue;
            }

            if (entry.Entity is IAuditableEntity auditableEntity)
            {
                HandleAuditMetadata(entry, auditableEntity, utcNow, actorUserId);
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
                var isRestore = entry.Property(nameof(IAuditableEntity.IsDeleted)).IsModified &&
                                entry.Property(nameof(IAuditableEntity.IsDeleted)).CurrentValue is false &&
                                entry.Property(nameof(IAuditableEntity.IsDeleted)).OriginalValue is true;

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
        var auditEntry = new AuditEntry(entry)
        {
            EntityName = entry.Metadata.ClrType.Name,
            ActionType = ResolveActionType(entry)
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
