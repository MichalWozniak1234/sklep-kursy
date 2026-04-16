using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data.Sklep;

namespace Sklep.Data.Data;

public class SklepDbContext : DbContext
{
    public SklepDbContext(DbContextOptions<SklepDbContext> options) : base(options)
    {
    }

    public DbSet<Course> Courses => Set<Course>();
    public DbSet<CourseEdition> CourseEditions => Set<CourseEdition>();
    public DbSet<CourseEditionLecturer> CourseEditionLecturers => Set<CourseEditionLecturer>();
    public DbSet<CourseMeeting> CourseMeetings => Set<CourseMeeting>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Lecturer> Lecturers => Set<Lecturer>();
    public DbSet<Semester> Semesters => Set<Semester>();
    public DbSet<User> Users => Set<User>();
    public DbSet<BuyerProfile> BuyerProfiles => Set<BuyerProfile>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<CourseEdition>()
            .Property(courseEdition => courseEdition.Price)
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

        modelBuilder.Entity<User>()
            .HasIndex(user => user.UserName)
            .IsUnique();

        modelBuilder.Entity<User>()
            .HasIndex(user => user.Email)
            .IsUnique();

        modelBuilder.Entity<Order>()
            .HasIndex(order => order.OrderNumber)
            .IsUnique();

        modelBuilder.Entity<Course>()
            .HasIndex(course => course.Code)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseEdition>()
            .HasIndex(courseEdition => courseEdition.EditionCode)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<Semester>()
            .HasIndex(semester => semester.Name)
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<CourseEditionLecturer>()
            .HasIndex(assignment => new { assignment.CourseEditionId, assignment.RoleType })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");

        modelBuilder.Entity<User>()
            .HasOne(user => user.BuyerProfile)
            .WithOne(profile => profile.User)
            .HasForeignKey<BuyerProfile>(profile => profile.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<CourseEdition>()
            .HasOne(courseEdition => courseEdition.Course)
            .WithMany(course => course.Editions)
            .HasForeignKey(courseEdition => courseEdition.CourseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseEdition>()
            .HasOne(courseEdition => courseEdition.Semester)
            .WithMany(semester => semester.CourseEditions)
            .HasForeignKey(courseEdition => courseEdition.SemesterId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseEditionLecturer>()
            .HasOne(assignment => assignment.CourseEdition)
            .WithMany(courseEdition => courseEdition.LecturerAssignments)
            .HasForeignKey(assignment => assignment.CourseEditionId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseEditionLecturer>()
            .HasOne(assignment => assignment.Lecturer)
            .WithMany(lecturer => lecturer.CourseEditionLecturers)
            .HasForeignKey(assignment => assignment.LecturerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CourseMeeting>()
            .HasOne(meeting => meeting.CourseEdition)
            .WithMany(courseEdition => courseEdition.Meetings)
            .HasForeignKey(meeting => meeting.CourseEditionId)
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
            .HasOne(orderItem => orderItem.CourseEdition)
            .WithMany(courseEdition => courseEdition.OrderItems)
            .HasForeignKey(orderItem => orderItem.CourseEditionId)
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
            .HasOne(enrollment => enrollment.CourseEdition)
            .WithMany(courseEdition => courseEdition.Enrollments)
            .HasForeignKey(enrollment => enrollment.CourseEditionId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Enrollment>()
            .HasOne(enrollment => enrollment.OrderItem)
            .WithMany(orderItem => orderItem.Enrollments)
            .HasForeignKey(enrollment => enrollment.OrderItemId)
            .OnDelete(DeleteBehavior.Restrict);

        base.OnModelCreating(modelBuilder);
    }
}
